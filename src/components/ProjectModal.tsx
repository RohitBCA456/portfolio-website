import { useEffect, useState } from 'react';
import { fetchRepoReadme, formatMonthYear, formatRelativeDate } from '../services/github';
import type { EnrichedProject } from '../types/portfolio';

interface ProjectModalProps {
  username: string;
  project: EnrichedProject | null;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

export function ProjectModal({ username, project, onClose, onCopy }: ProjectModalProps) {
  const [readme, setReadme] = useState<string | null>(null);
  const [loadingReadme, setLoadingReadme] = useState(false);
  const [showRawReadme, setShowRawReadme] = useState(false);

  useEffect(() => {
    if (!project) return;
    setShowRawReadme(false);
    setReadme(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  useEffect(() => {
    if (!project || !showRawReadme || readme !== null) return;
    let active = true;
    setLoadingReadme(true);
    fetchRepoReadme(username, project.name).then((text) => {
      if (!active) return;
      setReadme(text ?? '# No README.md found for this repository.');
      setLoadingReadme(false);
    });
    return () => {
      active = false;
    };
  }, [project, showRawReadme, readme, username]);

  if (!project) return null;

  const cloneCmd = `git clone ${project.html_url}.git`;
  const langEntries = project.languagesBreakdown
    ? Object.entries(project.languagesBreakdown).sort((a, b) => b[1] - a[1])
    : [];
  const totalBytes = langEntries.reduce((s, [, n]) => s + n, 0) || 1;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={project.name}>
      <div className="modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
              cat ~/projects/{project.name}/README.md
            </span>
            <span className={`status-tag status-${project.status}`}>{project.status}</span>
          </div>
          <button type="button" className="chrome-btn" onClick={onClose}>
            [ESC] close
          </button>
        </div>

        <div className="modal-body">
          <div>
            <p style={{ margin: '0 0 8px 0', color: 'var(--text-primary)', fontSize: '14px', fontWeight: 600 }}>
              {project.tagline}
            </p>
            {project.description && project.description !== project.tagline && (
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                {project.description}
              </p>
            )}
          </div>

          <div className="tag-row">
            {project.techStack.map((t) => (
              <span key={t} className="tech-tag">
                {t}
              </span>
            ))}
          </div>

          {project.architectureNote && (
            <div>
              <div className="comment-line" style={{ marginBottom: '6px' }}>
                # architecture flow
              </div>
              <div className="arch-box">{project.architectureNote}</div>
            </div>
          )}

          <div>
            <div className="comment-line" style={{ marginBottom: '8px' }}>
              # key engineering highlights
            </div>
            <ul className="bullet-list">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>

          {langEntries.length > 0 && (
            <div>
              <div className="comment-line" style={{ marginBottom: '8px' }}>
                # language breakdown
              </div>
              <div className="lang-bars">
                {langEntries.map(([lang, bytes]) => {
                  const pct = Math.max(1, Math.round((bytes / totalBytes) * 100));
                  return (
                    <div key={lang} className="lang-bar-row">
                      <span style={{ color: 'var(--text-primary)' }}>{lang}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ color: 'var(--accent)', textAlign: 'right' }}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span>stars: <strong style={{ color: 'var(--text-primary)' }}>{project.stargazers_count}</strong></span>
            <span>forks: <strong style={{ color: 'var(--text-primary)' }}>{project.forks_count}</strong></span>
            <span>branch: <strong style={{ color: 'var(--text-primary)' }}>{project.default_branch}</strong></span>
            <span>created: <strong style={{ color: 'var(--text-primary)' }}>{formatMonthYear(project.created_at)}</strong></span>
            <span>pushed: <strong style={{ color: 'var(--text-primary)' }}>{formatRelativeDate(project.pushed_at)}</strong></span>
          </div>

          <div className="code-copy">
            <code style={{ color: 'var(--accent)' }}>$ {cloneCmd}</code>
            <button type="button" className="chrome-btn" onClick={() => onCopy(cloneCmd, 'clone command')}>
              copy
            </button>
          </div>

          <div className="action-row" style={{ marginTop: 0 }}>
            <a href={project.html_url} target="_blank" rel="noreferrer" className="cmd-btn primary">
              open on GitHub ↗
            </a>
            {project.homepage && (
              <a href={project.homepage} target="_blank" rel="noreferrer" className="cmd-btn">
                live demo ↗
              </a>
            )}
            <button
              type="button"
              className="cmd-btn"
              onClick={() => setShowRawReadme((v) => !v)}
            >
              {showRawReadme ? 'hide live README' : '$ fetch raw README.md'}
            </button>
          </div>

          {showRawReadme && (
            <pre className="readme-raw">
              {loadingReadme ? 'Fetching live README.md from GitHub API...' : readme}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
