import { useMemo, useState } from 'react';
import { formatRelativeDate } from '../services/github';
import type { EnrichedProject, PortfolioDataState, ProjectCategory } from '../types/portfolio';

interface ProjectsPaneProps {
  data: PortfolioDataState;
  projects: EnrichedProject[];
  loading: boolean;
  onSelectProject: (project: EnrichedProject) => void;
  onRefresh: () => void;
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'backend', label: 'backend' },
  { id: 'microservices', label: 'microservices' },
  { id: 'devops', label: 'devops' },
  { id: 'cloud', label: 'cloud' },
  { id: 'fullstack', label: 'fullstack' },
];

export function ProjectsPane({
  data,
  projects,
  loading,
  onSelectProject,
  onRefresh,
}: ProjectsPaneProps) {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const [mode, setMode] = useState<'best' | 'all'>('best');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (mode === 'best' && !p.featured) return false;
      if (category !== 'all' && !p.categories.includes(category)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q)) ||
        (p.language ?? '').toLowerCase().includes(q)
      );
    });
  }, [projects, mode, category, query]);

  return (
    <div className="pane-enter">
      <div className="prompt-line">
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~/projects</span>
        <span className="prompt-cmd">$ gh repo list {data.username}</span>
        <span className="prompt-flag">
          --{mode === 'best' ? 'featured' : 'all'}
          {category !== 'all' ? ` --topic=${category}` : ''}
        </span>
        <button
          className="chrome-btn"
          style={{ marginLeft: 'auto' }}
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? 'syncing...' : `↻ sync (${data.source})`}
        </button>
      </div>

      <div className="filter-bar">
        <div className="filter-group" role="tablist" aria-label="View scope">
          <button
            type="button"
            className={`chip ${mode === 'best' ? 'active' : ''}`}
            onClick={() => setMode('best')}
          >
            ★ best picks ({projects.filter((p) => p.featured).length})
          </button>
          <button
            type="button"
            className={`chip ${mode === 'all' ? 'active' : ''}`}
            onClick={() => setMode('all')}
          >
            all repos ({projects.length})
          </button>
        </div>

        <div className="filter-group" aria-label="Category filter">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${category === c.id ? 'active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              --{c.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="grep repo / tech..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter repositories"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="term-card" style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '28px' }}>
          No repositories matched your filter. Try switching to <code>all repos</code> or clearing search.
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((proj, index) => (
            <button
              key={proj.name}
              type="button"
              className="project-card"
              onClick={() => onSelectProject(proj)}
            >
              <div className="project-top">
                <div className="project-name">
                  <span className="prefix">{String(index + 1).padStart(2, '0')} ./</span>
                  {proj.name}
                </div>
                <span className={`status-tag status-${proj.status}`}>{proj.status}</span>
              </div>

              <p className="project-desc">{proj.tagline}</p>

              <div className="tag-row">
                {proj.techStack.slice(0, 6).map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
                {proj.techStack.length > 6 && (
                  <span className="tech-tag" style={{ color: 'var(--text-muted)' }}>
                    +{proj.techStack.length - 6}
                  </span>
                )}
              </div>

              <div className="project-meta">
                <div className="project-meta-left">
                  <span>{proj.language ?? 'Multi'}</span>
                  <span>★ {proj.stargazers_count}</span>
                  <span>⑂ {proj.forks_count}</span>
                  <span>{formatRelativeDate(proj.pushed_at)}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {proj.homepage && <span className="live-indicator">● LIVE</span>}
                  <span>inspect →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
