export type PaneId = 'overview' | 'projects' | 'stack' | 'shell' | 'contact';

export type ThemeId = 'emerald' | 'amber' | 'tokyo' | 'gruvbox';

export type ProjectCategory =
  | 'all'
  | 'backend'
  | 'microservices'
  | 'devops'
  | 'fullstack'
  | 'cloud';

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  email: string | null;
  hireable: boolean | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  topics: string[];
  homepage: string | null;
  html_url: string;
  default_branch: string;
  created_at: string;
  pushed_at: string;
  updated_at: string;
}

export interface CuratedProjectMeta {
  title?: string;
  tagline: string;
  categories: Exclude<ProjectCategory, 'all'>[];
  featured: boolean;
  featuredRank: number;
  status: 'active' | 'production' | 'shipped' | 'experiment';
  techStack: string[];
  highlights: string[];
  architectureNote?: string;
  languagesBreakdown?: Record<string, number>;
}

export interface EnrichedProject extends GitHubRepo {
  score: number;
  categories: Exclude<ProjectCategory, 'all'>[];
  featured: boolean;
  status: 'active' | 'production' | 'shipped' | 'experiment';
  tagline: string;
  techStack: string[];
  highlights: string[];
  architectureNote?: string;
  languagesBreakdown?: Record<string, number>;
}

export interface SkillGroup {
  id: string;
  dir: string;
  title: string;
  command: string;
  items: {
    name: string;
    level: 'core' | 'strong' | 'working';
    context: string;
  }[];
}

export interface PortfolioDataState {
  username: string;
  user: GitHubUser;
  repos: GitHubRepo[];
  source: 'live' | 'cache' | 'snapshot';
  fetchedAt: string;
  rateLimited?: boolean;
  error?: string | null;
}

export interface ThemeSpec {
  id: ThemeId;
  label: string;
  desc: string;
  swatch: string;
}
