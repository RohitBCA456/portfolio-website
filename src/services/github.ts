import {
  CURATED_PROJECTS,
  DEFAULT_GITHUB_USERNAME,
  EXCLUDED_FROM_FEATURED,
} from '../data/curated';
import { SNAPSHOT_REPOS, SNAPSHOT_TIMESTAMP, SNAPSHOT_USER } from '../data/snapshot';
import type {
  EnrichedProject,
  GitHubRepo,
  GitHubUser,
  PortfolioDataState,
  ProjectCategory,
} from '../types/portfolio';

const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedPayload {
  user: GitHubUser;
  repos: GitHubRepo[];
  fetchedAt: string;
}

function cacheKey(username: string): string {
  return `gh_terminal_portfolio_v1_${username.toLowerCase()}`;
}

export function readCache(username: string): CachedPayload | null {
  try {
    const raw = localStorage.getItem(cacheKey(username));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (!parsed?.user || !Array.isArray(parsed?.repos) || !parsed?.fetchedAt) return null;
    const age = Date.now() - new Date(parsed.fetchedAt).getTime();
    if (Number.isNaN(age) || age > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(username: string, payload: CachedPayload): void {
  try {
    localStorage.setItem(cacheKey(username), JSON.stringify(payload));
  } catch {
    // Ignore storage quota issues
  }
}

export async function fetchGitHubPortfolio(
  username: string,
  options: { force?: boolean } = {}
): Promise<PortfolioDataState> {
  const cleanUser = username.trim() || DEFAULT_GITHUB_USERNAME;

  if (!options.force) {
    const cached = readCache(cleanUser);
    if (cached) {
      return {
        username: cleanUser,
        user: cached.user,
        repos: cached.repos,
        source: 'cache',
        fetchedAt: cached.fetchedAt,
        error: null,
      };
    }
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&sort=pushed`,
        { headers: { Accept: 'application/vnd.github+json' } }
      ),
    ]);

    if (userRes.status === 403 || reposRes.status === 403) {
      if (cleanUser.toLowerCase() === DEFAULT_GITHUB_USERNAME.toLowerCase()) {
        return {
          username: DEFAULT_GITHUB_USERNAME,
          user: SNAPSHOT_USER,
          repos: SNAPSHOT_REPOS,
          source: 'snapshot',
          fetchedAt: SNAPSHOT_TIMESTAMP,
          rateLimited: true,
          error: 'GitHub API rate limit reached — serving verified snapshot.',
        };
      }
      throw new Error('GitHub API rate limit exceeded (try again later).');
    }

    if (!userRes.ok) {
      throw new Error(`GitHub user "${cleanUser}" not found (HTTP ${userRes.status}).`);
    }
    if (!reposRes.ok) {
      throw new Error(`Failed to fetch repos for "${cleanUser}" (HTTP ${reposRes.status}).`);
    }

    const user = (await userRes.json()) as GitHubUser;
    const reposRaw = (await reposRes.json()) as GitHubRepo[];
    const fetchedAt = new Date().toISOString();

    const payload: CachedPayload = {
      user,
      repos: reposRaw.filter((r) => !r.archived),
      fetchedAt,
    };
    writeCache(cleanUser, payload);

    return {
      username: cleanUser,
      user: payload.user,
      repos: payload.repos,
      source: 'live',
      fetchedAt,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach GitHub API.';
    if (cleanUser.toLowerCase() === DEFAULT_GITHUB_USERNAME.toLowerCase()) {
      return {
        username: DEFAULT_GITHUB_USERNAME,
        user: SNAPSHOT_USER,
        repos: SNAPSHOT_REPOS,
        source: 'snapshot',
        fetchedAt: SNAPSHOT_TIMESTAMP,
        error: `${message} Showing verified snapshot.`,
      };
    }
    return {
      username: DEFAULT_GITHUB_USERNAME,
      user: SNAPSHOT_USER,
      repos: SNAPSHOT_REPOS,
      source: 'snapshot',
      fetchedAt: SNAPSHOT_TIMESTAMP,
      error: message,
    };
  }
}

export async function fetchRepoReadme(
  username: string,
  repoName: string
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/readme`,
      { headers: { Accept: 'application/vnd.github.raw+json' } }
    );
    if (!res.ok) return null;
    const text = await res.text();
    return text.slice(0, 6000);
  } catch {
    return null;
  }
}

function inferCategories(repo: GitHubRepo): Exclude<ProjectCategory, 'all'>[] {
  const hay = `${repo.name} ${repo.description ?? ''} ${(repo.topics ?? []).join(' ')}`.toLowerCase();
  const cats = new Set<Exclude<ProjectCategory, 'all'>>();
  if (/micro|gateway|rabbitmq|queue|event|notify|memory/.test(hay)) cats.add('microservices');
  if (/docker|kube|k8s|devops|ci\/cd|compose|agent/.test(hay)) cats.add('devops');
  if (/aws|ec2|rds|cloud|load-balancer|vercel/.test(hay)) cats.add('cloud');
  if (/api|backend|server|node|express|postgres|mongo|redis|python|sql/.test(hay)) cats.add('backend');
  if (repo.homepage || /website|app|frontend|chat|playlist|portal|clone/.test(hay)) cats.add('fullstack');
  if (cats.size === 0) cats.add('backend');
  return Array.from(cats);
}

export function enrichAndRankRepos(repos: GitHubRepo[], isOwner: boolean): EnrichedProject[] {
  const filtered = repos.filter((r) => !r.fork && !r.archived && r.name !== 'BookStore');

  const enriched: EnrichedProject[] = filtered.map((repo) => {
    const curated = isOwner ? CURATED_PROJECTS[repo.name] : undefined;
    const daysSincePush = Math.max(
      0,
      (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    const recencyScore = Math.max(0, 28 - Math.min(28, daysSincePush / 18));
    const descriptionScore = repo.description && repo.description.trim().length > 20 ? 14 : 0;
    const liveDemoScore = repo.homepage && repo.homepage.trim().length > 4 ? 10 : 0;
    const sizeScore = repo.size > 0 ? Math.min(10, Math.log10(repo.size + 1) * 3.2) : 0;
    const engagementScore = repo.stargazers_count * 12 + repo.forks_count * 8;
    const curatedBonus = curated ? curated.featuredRank : EXCLUDED_FROM_FEATURED.has(repo.name) ? -40 : 0;

    const score = Math.round(
      curatedBonus + engagementScore + recencyScore + descriptionScore + liveDemoScore + sizeScore
    );

    const isFeatured = curated ? curated.featured : !EXCLUDED_FROM_FEATURED.has(repo.name) && (repo.stargazers_count > 0 || Boolean(repo.description && repo.homepage));

    return {
      ...repo,
      score,
      categories: curated?.categories ?? inferCategories(repo),
      featured: isFeatured,
      status: curated?.status ?? (repo.homepage ? 'production' : daysSincePush < 90 ? 'active' : 'shipped'),
      tagline:
        curated?.tagline ??
        (repo.description?.slice(0, 110) || `${repo.language ?? 'Software'} repository on GitHub`),
      techStack:
        curated?.techStack ??
        Array.from(
          new Set(
            [repo.language, ...(repo.topics ?? [])].filter((x): x is string => Boolean(x))
          )
        ),
      highlights:
        curated?.highlights ??
        (repo.description ? [repo.description] : ['Explore the source code directly on GitHub.']),
      architectureNote: curated?.architectureNote,
      languagesBreakdown: curated?.languagesBreakdown,
    };
  });

  return enriched.sort((a, b) => b.score - a.score);
}

export function computeLanguageDistribution(
  repos: GitHubRepo[]
): { language: string; count: number; pct: number }[] {
  const counts = new Map<string, number>();
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  }
  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0) || 1;
  return Array.from(counts.entries())
    .map(([language, count]) => ({
      language,
      count,
      pct: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}

export function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return '1d ago';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

export function formatMonthYear(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return iso.slice(0, 7);
  }
}
