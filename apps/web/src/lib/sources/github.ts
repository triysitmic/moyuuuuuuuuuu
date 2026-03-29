import { Octokit } from "@octokit/rest";
import type { TrendItem } from "@/lib/sources/types";
import { SourceFetchError } from "@/lib/sources/types";

function sinceDate(): string {
  const d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

/**
 * FR-012 — 使用官方 Search API 近似「新仓库按 Star 排序」，非网页 Trending 页。
 */
export async function fetchGithubReposSearch(): Promise<TrendItem[]> {
  const token = process.env.GITHUB_TOKEN;
  const octokit = new Octokit({
    auth: token || undefined,
    userAgent: "moyu-trends-aggregator/0.1 (WP02; +https://github.com/)",
  });

  const q = `created:>${sinceDate()}`;
  try {
    const { data } = await octokit.rest.search.repos({
      q,
      sort: "stars",
      order: "desc",
      per_page: 20,
    });

    return data.items.map((repo, i) => ({
      id: String(repo.id),
      title: repo.full_name,
      url: repo.html_url,
      rank: i + 1,
      heat: repo.stargazers_count != null ? `${repo.stargazers_count} stars` : null,
      publishedAt: repo.created_at ?? null,
    }));
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string; response?: { headers?: { "retry-after"?: string } } };
    if (err.status === 403 || err.status === 429) {
      const retry = err.response?.headers?.["retry-after"];
      throw new SourceFetchError(
        "GITHUB_RATE",
        retry
          ? `GitHub API 限速，请 ${retry} 秒后再试或配置 GITHUB_TOKEN`
          : "GitHub API 限速，请稍后或配置 GITHUB_TOKEN",
      );
    }
    throw new SourceFetchError("GITHUB", err.message || "GitHub API 请求失败");
  }
}
