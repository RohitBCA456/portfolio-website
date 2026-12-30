import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_GITHUB_USERNAME, THEMES } from './data/curated';
import { SNAPSHOT_REPOS, SNAPSHOT_TIMESTAMP, SNAPSHOT_USER } from './data/snapshot';
import { ContactPane } from './components/ContactPane';
import { OverviewPane } from './components/OverviewPane';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsPane } from './components/ProjectsPane';
import { ShellPane } from './components/ShellPane';
import { StackPane } from './components/StackPane';
import {
  computeLanguageDistribution,
  enrichAndRankRepos,
  fetchGitHubPortfolio,
} from './services/github';
import type { EnrichedProject, PaneId, PortfolioDataState, ThemeId } from './types/portfolio';

const NAV_TABS: { id: PaneId; idx: number; label: string }[] = [
  { id: 'overview', idx: 0, label: 'overview' },
  { id: 'projects', idx: 1, label: 'projects' },
  { id: 'stack', idx: 2, label: 'stack' },
  { id: 'shell', idx: 3, label: 'shell' },
  { id: 'contact', idx: 4, label: 'contact' },
];

export default function App() {
  const initialUser = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('user')?.trim() || DEFAULT_GITHUB_USERNAME;
  }, []);

  const [activePane, setActivePane] = useState<PaneId>('overview');
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem('terminal_portfolio_theme') as ThemeId | null;
      return saved && THEMES.some((t) => t.id === saved) ? saved : 'emerald';
    } catch {
      return 'emerald';
    }
  });
  const [crtEnabled, setCrtEnabled] = useState(true);
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [portfolio, setPortfolio] = useState<PortfolioDataState>({
    username: initialUser,
    user: SNAPSHOT_USER,
    repos: SNAPSHOT_REPOS,
    source: 'snapshot',
    fetchedAt: SNAPSHOT_TIMESTAMP,
    error: null,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('terminal_portfolio_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const loadUser = useCallback(async (username: string, force = false) => {
    setLoading(true);
    const result = await fetchGitHubPortfolio(username, { force });
    setPortfolio(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadUser(initialUser, false);
  }, [initialUser, loadUser]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  }, []);

  const handleCopy = useCallback(
    (text: string, label: string) => {
      navigator.clipboard?.writeText(text).then(
        () => showToast(`copied ${label}`),
        () => showToast(`copy unavailable — select manually`)
      );
    },
    [showToast]
  );

  // Keyboard shortcuts: 1-5 switch panes when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (e.key === '/' && !inField && !selectedProject) {
        e.preventDefault();
        setActivePane('shell');
        return;
      }

      if (inField || e.metaKey || e.ctrlKey || e.altKey || selectedProject) return;

      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < NAV_TABS.length) {
        setActivePane(NAV_TABS[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const isOwner = portfolio.username.toLowerCase() === DEFAULT_GITHUB_USERNAME.toLowerCase();

  const rankedProjects = useMemo(
    () => enrichAndRankRepos(portfolio.repos, isOwner),
    [portfolio.repos, isOwner]
  );

  const featuredProjects = useMemo(
    () => rankedProjects.filter((p) => p.featured),
    [rankedProjects]
  );

  const languages = useMemo(
    () => computeLanguageDistribution(portfolio.repos),
    [portfolio.repos]
  );

  const liveDemoCount = useMemo(
    () => portfolio.repos.filter((r) => !r.fork && Boolean(r.homepage && r.homepage.trim())).length,
    [portfolio.repos]
  );

  return (
    <div className="app-shell">
      {crtEnabled && (
        <>
          <div className="crt-vignette" aria-hidden="true" />
          <div className="crt-overlay" aria-hidden="true" />
        </>
      )}

      <div className="terminal-window">
        {/* Top Window Chrome */}
        <header className="window-bar">
          <div className="window-left">
            <div className="traffic-dots" aria-hidden="true">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
            </div>
            <div className="session-title">
              <strong>{portfolio.username.toLowerCase()}@dibrugarh-dev</strong>: ~/portfolio/{activePane} (zsh)
            </div>
          </div>

          <div className="window-controls">
            <span className="status-badge">
              <span className="pulse-dot" />
              {loading ? 'SYNCING GH' : 'ONLINE · OPEN TO WORK'}
            </span>

            <div className="theme-pills" role="group" aria-label="Terminal themes">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.desc}
                  className={`theme-pill ${theme === t.id ? 'active' : ''}`}
                  onClick={() => setTheme(t.id)}
                >
                  <span className="swatch" style={{ background: t.swatch }} />
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`chrome-btn ${crtEnabled ? 'active' : ''}`}
              onClick={() => setCrtEnabled((v) => !v)}
              title="Toggle subtle CRT scanlines"
            >
              CRT:{crtEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </header>

        {/* Scrollable Active Pane */}
        <main className="terminal-body">
          {activePane === 'overview' && (
            <OverviewPane
              data={portfolio}
              user={portfolio.user}
              featuredProjects={featuredProjects.length > 0 ? featuredProjects : rankedProjects}
              languagesCount={languages.length}
              liveDemoCount={liveDemoCount}
              onNavigate={setActivePane}
              onSelectProject={setSelectedProject}
              onRefresh={() => void loadUser(portfolio.username, true)}
              loading={loading}
            />
          )}

          {activePane === 'projects' && (
            <ProjectsPane
              data={portfolio}
              projects={rankedProjects}
              loading={loading}
              onSelectProject={setSelectedProject}
              onRefresh={() => void loadUser(portfolio.username, true)}
            />
          )}

          {activePane === 'stack' && (
            <StackPane
              languages={languages}
              username={portfolio.username}
              repoCount={rankedProjects.length}
            />
          )}

          {activePane === 'shell' && (
            <ShellPane
              data={portfolio}
              projects={rankedProjects}
              theme={theme}
              crtEnabled={crtEnabled}
              onSetTheme={setTheme}
              onSetCrt={setCrtEnabled}
              onNavigate={setActivePane}
              onSelectProject={setSelectedProject}
              onRefresh={() => loadUser(portfolio.username, true)}
              onSwitchUser={async (u) => {
                await loadUser(u, true);
              }}
            />
          )}

          {activePane === 'contact' && (
            <ContactPane user={portfolio.user} onCopy={handleCopy} />
          )}
        </main>

        {/* Bottom tmux Navigation Bar */}
        <nav className="tmux-bar" aria-label="Portfolio sections">
          <div className="tmux-tabs">
            <span className="tmux-session">[rohit]</span>
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tmux-tab ${activePane === tab.id ? 'active' : ''}`}
                onClick={() => setActivePane(tab.id)}
              >
                {tab.idx}:{tab.label}{activePane === tab.id ? '*' : ''}
              </button>
            ))}
          </div>
          <div className="tmux-right">
            <span className={`sync-pill ${portfolio.source === 'snapshot' ? 'snapshot' : ''}`}>
              GH:{portfolio.username} [{portfolio.source.toUpperCase()}]
            </span>
            <span>{rankedProjects.length} repos</span>
            <span>keys: 1-5 · / shell</span>
          </div>
        </nav>
      </div>

      <ProjectModal
        username={portfolio.username}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onCopy={handleCopy}
      />

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  );
}
