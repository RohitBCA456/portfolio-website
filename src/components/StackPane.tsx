import { SKILL_GROUPS } from '../data/curated';

interface StackPaneProps {
  languages: { language: string; count: number; pct: number }[];
  username: string;
  repoCount: number;
}

export function StackPane({ languages, username, repoCount }: StackPaneProps) {
  return (
    <div className="pane-enter">
      <div className="prompt-line">
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~/skills</span>
        <span className="prompt-cmd">$ tree -L 2 --dirsfirst</span>
        <span className="comment-line"># verified from GitHub profile &amp; repository manifests</span>
      </div>

      <div className="skills-grid">
        {SKILL_GROUPS.map((group) => (
          <section key={group.id} className="term-card">
            <div className="term-card-header">
              <span>drwxr-xr-x {group.dir}</span>
              <span>{group.title}</span>
            </div>
            <div>
              {group.items.map((item) => (
                <div key={item.name} className="skill-row">
                  <span className="skill-name">{item.name}</span>
                  <div className="skill-meta">
                    <span className="skill-ctx">{item.context}</span>
                    <span className={`level-badge level-${item.level}`}>
                      {item.level}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="term-card">
        <div className="term-card-header">
          <span>// live github language distribution (@{username})</span>
          <span>{repoCount} original repos</span>
        </div>
        {languages.length === 0 ? (
          <p className="comment-line" style={{ margin: 0 }}>
            No language metadata returned by GitHub for this account yet.
          </p>
        ) : (
          <div className="lang-bars">
            {languages.map((lang) => (
              <div key={lang.language} className="lang-bar-row">
                <span style={{ color: 'var(--text-primary)' }}>{lang.language}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.max(3, lang.pct)}%` }} />
                </div>
                <span style={{ color: 'var(--accent)', textAlign: 'right' }}>
                  {lang.pct}% ({lang.count})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
