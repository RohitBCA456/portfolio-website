import { PROFILE_EXTRAS } from '../data/curated';
import type { GitHubUser } from '../types/portfolio';

interface ContactPaneProps {
  user: GitHubUser;
  onCopy: (text: string, label: string) => void;
}

export function ContactPane({ user, onCopy }: ContactPaneProps) {
  return (
    <div className="pane-enter">
      <div className="prompt-line">
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~</span>
        <span className="prompt-cmd">$ cat ~/.contact</span>
        <span className="comment-line"># open to backend / cloud roles &amp; collaborations</span>
      </div>

      <div className="contact-grid">
        <section className="term-card">
          <div className="term-card-header">
            <span>// direct channels</span>
            <span>response: fast</span>
          </div>

          <div className="contact-item">
            <div>
              <div className="stat-label">Email</div>
              <a href={`mailto:${PROFILE_EXTRAS.email}`} style={{ fontSize: '13.5px' }}>
                {PROFILE_EXTRAS.email}
              </a>
            </div>
            <button
              type="button"
              className="chrome-btn"
              onClick={() => onCopy(PROFILE_EXTRAS.email, 'email')}
            >
              copy
            </button>
          </div>

          <div className="contact-item">
            <div>
              <div className="stat-label">GitHub</div>
              <a href={PROFILE_EXTRAS.githubUrl} target="_blank" rel="noreferrer" style={{ fontSize: '13.5px' }}>
                github.com/RohitBCA456
              </a>
            </div>
            <a
              href={PROFILE_EXTRAS.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="chrome-btn"
            >
              open ↗
            </a>
          </div>

          <div className="contact-item">
            <div>
              <div className="stat-label">Location &amp; Education</div>
              <div style={{ color: 'var(--text-primary)', fontSize: '13px' }}>
                {PROFILE_EXTRAS.education}
              </div>
            </div>
            <span className="status-tag status-active">IST (UTC+5:30)</span>
          </div>

          <div className="contact-item">
            <div>
              <div className="stat-label">Availability</div>
              <div style={{ color: 'var(--accent)', fontSize: '13px' }}>
                {user.hireable !== false
                  ? 'Actively looking for backend / cloud opportunities'
                  : 'Open to interesting engineering conversations'}
              </div>
            </div>
            <span className="status-tag status-production">OPEN</span>
          </div>
        </section>

        <section className="term-card">
          <div className="term-card-header">
            <span>// ~/.contact.json</span>
            <span>readonly</span>
          </div>
          <pre
            style={{
              margin: 0,
              color: 'var(--text-secondary)',
              fontSize: '12.5px',
              lineHeight: 1.65,
              overflowX: 'auto',
            }}
          >
{`{
  "name": "Rohit Yadav",
  "handle": "@RohitBCA456",
  "role": "Backend & Cloud Developer",
  "email": "${PROFILE_EXTRAS.email}",
  "github": "${PROFILE_EXTRAS.githubUrl}",
  "focus": [
    "Node.js / Express / TypeScript",
    "PostgreSQL (PostGIS) / MongoDB / Redis",
    "RabbitMQ / Socket.IO / Microservices",
    "Docker / Kubernetes / AWS (EC2, RDS)"
  ],
  "hireable": true
}`}
          </pre>
          <div className="action-row">
            <a href={`mailto:${PROFILE_EXTRAS.email}`} className="cmd-btn primary">
              $ mail -s "Opportunity" rohit
            </a>
            <button
              type="button"
              className="cmd-btn"
              onClick={() => onCopy(`curl -s https://api.github.com/users/RohitBCA456`, 'API command')}
            >
              copy GH api curl
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
