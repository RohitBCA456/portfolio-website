import { PROFILE_EXTRAS } from '../data/curated';
import { formatMonthYear, formatRelativeDate } from '../services/github';
import type { EnrichedProject, GitHubUser, PaneId, PortfolioDataState } from '../types/portfolio';

interface OverviewPaneProps {
  data: PortfolioDataState;
  user: GitHubUser;
  featuredProjects: EnrichedProject[];
  languagesCount: number;
  liveDemoCount: number;
  onNavigate: (pane: PaneId) => void;
  onSelectProject: (project: EnrichedProject) => void;
  onRefresh: () => void;
  loading: boolean;
}

const ASCII_NAME = `
 ____   ___  _   _ ___ _____   __   __ _    ____    ___     __
|  _ \\ / _ \\| | | |_ _|_   _|  \\ \\ / // \\  |  _ \\  / \\ \\   / /
| |_) | | | | |_| || |  | |     \\ V // _ \\ | | | |/ _ \\ \\ / /
|  _ <| |_| |  _  || |  | |      | |/ ___ \\| |_| / ___ \\ V /
|_| \\_\\\\___/|_| |_|___| |_|      |_/_/   \\_\\____/_/   \\_\\_/
`.trim();

export function OverviewPane({
  data,
  user,
  featuredProjects,
  languagesCount,
  liveDemoCount,
  onNavigate,
  onSelectProject,
  onRefresh,
  loading,
}: OverviewPaneProps) {
  const isOwner = data.username.toLowerCase() === 'rohitbca456';
  const totalStars = data.repos.reduce((s, r) => s + r.stargazers_count, 0);
  const topFour = featuredProjects.slice(0, 4);

  return (
    <div className="pane-enter">
      <div className="prompt-line">
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~/portfolio</span>
        <span className="prompt-cmd">$ neofetch</span>
        <span className="prompt-flag">--live-github</span>
        <span className="comment-line">
          # source: {data.source} ({formatRelativeDate(data.fetchedAt)})
        </span>
      </div>

      {data.error && (
        <div className="notice-banner">
          <span>[WARN] {data.error}</span>
          <button className="chrome-btn" onClick={onRefresh} disabled={loading}>
            {loading ? 'syncing...' : 'retry'}
          </button>
        </div>
      )}

      <div className="overview-grid">
        <section className="term-card">
          <div className="term-card-header">
            <span>// identity &amp; summary</span>
            <span>@{user.login}</span>
          </div>
          <pre className="ascii-banner" aria-label="Rohit Yadav">
            {ASCII_NAME}
          </pre>
          <p style={{ margin: '0 0 10px 0', color: 'var(--accent-2)', fontWeight: 600 }}>
            &gt; {PROFILE_EXTRAS.role} — {isOwner ? PROFILE_EXTRAS.education : user.location ?? 'GitHub Developer'}
          </p>
          {isOwner ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-secondary)', fontSize: '12.6px' }}>
              {PROFILE_EXTRAS.aboutLines.map((line) => (
                <p key={line} style={{ margin: 0 }}>
                  {line}
                </p>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '12.6px' }}>
              {user.bio ?? 'Live public GitHub profile fetched via terminal portfolio.'}
            </p>
          )}
          <div className="action-row">
            <button className="cmd-btn primary" onClick={() => onNavigate('projects')}>
              $ ls projects --best
            </button>
            <button className="cmd-btn" onClick={() => onNavigate('stack')}>
              $ cat ~/skills.json
            </button>
            <button className="cmd-btn" onClick={() => onNavigate('shell')}>
              $ ./interactive-shell
            </button>
            <button className="cmd-btn" onClick={onRefresh} disabled={loading}>
              {loading ? '$ syncing...' : '$ gh sync --force'}
            </button>
          </div>
        </section>

        <section className="term-card">
          <div className="term-card-header">
            <span>// system info (neofetch)</span>
            <span>{user.hireable ? 'HIREABLE=true' : 'STATUS=active'}</span>
          </div>
          <div className="neofetch-wrap">
            <div className="avatar-frame">
              <img src={user.avatar_url} alt={`${user.name ?? user.login} GitHub avatar`} />
            </div>
            <div className="neofetch-kv">
              <span className="kv-k">user</span>
              <span className="kv-v">{user.name ?? user.login} (@{user.login})</span>
              <span className="kv-k">os</span>
              <span className="kv-v">Linux · Docker · AWS</span>
              <span className="kv-k">host</span>
              <span className="kv-v">{user.location?.trim() || 'Remote'}</span>
              <span className="kv-k">shell</span>
              <span className="kv-v">zsh 5.9 (portfolio-spa)</span>
              <span className="kv-k">focus</span>
              <span className="kv-v">Node.js · TS · PostgreSQL · RabbitMQ</span>
              <span className="kv-k">joined</span>
              <span className="kv-v">{formatMonthYear(user.created_at)}</span>
              <span className="kv-k">github</span>
              <span className="kv-v">
                <a href={user.html_url} target="_blank" rel="noreferrer">
                  github.com/{user.login}
                </a>
              </span>
              {isOwner && (
                <>
                  <span className="kv-k">email</span>
                  <span className="kv-v">
                    <a href={`mailto:${PROFILE_EXTRAS.email}`}>{PROFILE_EXTRAS.email}</a>
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="palette-row" aria-hidden="true">
            <span className="palette-block" style={{ background: 'var(--bg-terminal)', border: '1px solid var(--border-bright)' }} />
            <span className="palette-block" style={{ background: 'var(--accent)' }} />
            <span className="palette-block" style={{ background: 'var(--accent-2)' }} />
            <span className="palette-block" style={{ background: 'var(--warn)' }} />
            <span className="palette-block" style={{ background: 'var(--err)' }} />
            <span className="palette-block" style={{ background: 'var(--text-secondary)' }} />
          </div>
        </section>
      </div>

      <div className="stats-grid">
        <div className="stat-cell">
          <div className="stat-label">Public Repos</div>
          <div className="stat-val">{user.public_repos}</div>
          <div className="stat-sub">Live from GitHub API</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Best Curated</div>
          <div className="stat-val">{featuredProjects.length}</div>
          <div className="stat-sub">Ranked by depth &amp; recency</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Live Demos</div>
          <div className="stat-val">{liveDemoCount}</div>
          <div className="stat-sub">Deployed on Vercel</div>
        </div>
        <div className="stat-cell">
          <div className="stat-label">Languages / Stars</div>
          <div className="stat-val">
            {languagesCount} / {totalStars}
          </div>
          <div className="stat-sub">{user.followers} followers · {user.following} following</div>
        </div>
      </div>

      <div className="prompt-line" style={{ marginTop: '6px' }}>
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~/projects</span>
        <span className="prompt-cmd">$ ls -lt --top 4</span>
        <button
          className="chrome-btn"
          style={{ marginLeft: 'auto' }}
          onClick={() => onNavigate('projects')}
        >
          view all ({data.repos.length}) →
        </button>
      </div>

      <div className="projects-grid">
        {topFour.map((proj) => (
          <button
            key={proj.name}
            type="button"
            className="project-card"
            onClick={() => onSelectProject(proj)}
          >
            <div className="project-top">
              <div className="project-name">
                <span className="prefix">./</span>
                {proj.name}
              </div>
              <span className={`status-tag status-${proj.status}`}>{proj.status}</span>
            </div>
            <p className="project-desc">{proj.tagline}</p>
            <div className="tag-row">
              {proj.techStack.slice(0, 5).map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
            <div className="project-meta">
              <div className="project-meta-left">
                <span>{proj.language ?? 'Multi'}</span>
                <span>★ {proj.stargazers_count}</span>
                <span>pushed {formatRelativeDate(proj.pushed_at)}</span>
              </div>
              {proj.homepage ? (
                <span className="live-indicator">● LIVE</span>
              ) : (
                <span>cat README →</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
