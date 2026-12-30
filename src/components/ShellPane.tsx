import { useEffect, useRef, useState } from 'react';
import { PROFILE_EXTRAS, SKILL_GROUPS, THEMES } from '../data/curated';
import { formatMonthYear, formatRelativeDate } from '../services/github';
import type {
  EnrichedProject,
  PaneId,
  PortfolioDataState,
  ThemeId,
} from '../types/portfolio';

interface ShellEntry {
  id: number;
  command: string;
  output: string;
  tone?: 'default' | 'accent' | 'error' | 'info';
}

interface ShellPaneProps {
  data: PortfolioDataState;
  projects: EnrichedProject[];
  theme: ThemeId;
  crtEnabled: boolean;
  onSetTheme: (theme: ThemeId) => void;
  onSetCrt: (enabled: boolean) => void;
  onNavigate: (pane: PaneId) => void;
  onSelectProject: (project: EnrichedProject) => void;
  onRefresh: () => Promise<void>;
  onSwitchUser: (username: string) => Promise<void>;
}

const COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'ls',
  'projects',
  'cat',
  'open',
  'skills',
  'stack',
  'github',
  'refresh',
  'fetch',
  'contact',
  'theme',
  'crt',
  'clear',
  'history',
  'uname',
  'pwd',
  'date',
  'echo',
  'sudo',
];

const QUICK_CHIPS = [
  'help',
  'neofetch',
  'projects --top',
  'cat LeafSync',
  'skills',
  'theme amber',
  'sudo hire rohit',
];

export function ShellPane({
  data,
  projects,
  theme,
  crtEnabled,
  onSetTheme,
  onSetCrt,
  onNavigate,
  onSelectProject,
  onRefresh,
  onSwitchUser,
}: ShellPaneProps) {
  const [entries, setEntries] = useState<ShellEntry[]>([
    {
      id: 1,
      command: 'banner',
      tone: 'accent',
      output: [
        `Connected to ${data.username}'s interactive portfolio shell (source: ${data.source}).`,
        `Type "help" to list commands, use Tab to autocomplete, and ↑/↓ for history.`,
      ].join('\n'),
    },
  ]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const nextId = useRef(2);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries]);

  const append = (command: string, output: string, tone: ShellEntry['tone'] = 'default') => {
    const id = nextId.current++;
    setEntries((prev) => [...prev, { id, command, output, tone }]);
  };

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setCmdHistory((prev) => [...prev, trimmed]);
    setHistIdx(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const argStr = args.join(' ');

    switch (cmd) {
      case 'clear':
      case 'cls':
        setEntries([]);
        return;

      case 'help':
      case '?':
        append(
          trimmed,
          [
            'Available commands:',
            '  whoami                Show developer profile summary',
            '  neofetch              System & GitHub account overview',
            '  ls                    List portfolio sections & top projects',
            '  projects [--all|--top] Ranked GitHub projects table',
            '  cat <repo>            Inspect project details in modal/output',
            '  open <section|repo>   Jump to overview|projects|stack|contact or open repo',
            '  skills | stack        Display categorized tech stack',
            '  github                Show live GitHub sync details & stats',
            '  refresh               Force re-fetch from GitHub API',
            '  fetch <username>      Load any public GitHub user into the SPA',
            '  contact               Print email, GitHub & location',
            '  theme <name>          Switch theme: emerald | amber | tokyo | gruvbox',
            '  crt <on|off>          Toggle subtle CRT scanlines',
            '  history               Show session command history',
            '  uname [-a] / pwd / date / echo <text> / clear',
            '  sudo hire rohit       Try it :)',
          ].join('\n'),
          'info'
        );
        return;

      case 'whoami':
        append(
          trimmed,
          [
            `${data.user.name ?? data.user.login} (@${data.user.login})`,
            `${PROFILE_EXTRAS.role} · ${data.user.location ?? 'Remote'}`,
            data.user.bio ?? PROFILE_EXTRAS.tagline,
            `hireable: ${data.user.hireable ? 'true' : 'false'}`,
          ].join('\n'),
          'accent'
        );
        return;

      case 'neofetch':
        append(
          trimmed,
          [
            `rohit@yadav-dev`,
            `──────────────────────────`,
            `User     : ${data.user.name ?? data.user.login} (@${data.user.login})`,
            `Location : ${data.user.location ?? 'Remote'}`,
            `Joined   : ${formatMonthYear(data.user.created_at)}`,
            `Repos    : ${data.user.public_repos} public (${projects.length} original)`,
            `Followers: ${data.user.followers} · Following: ${data.user.following}`,
            `Theme    : ${theme} (crt: ${crtEnabled ? 'on' : 'off'})`,
            `Source   : ${data.source} (${formatRelativeDate(data.fetchedAt)})`,
          ].join('\n'),
          'accent'
        );
        return;

      case 'ls':
        if (args[0] === 'projects' || args[0] === '~/projects') {
          append(
            trimmed,
            projects
              .slice(0, 12)
              .map((p) => `${p.featured ? '★' : ' '} ${p.name.padEnd(28)} ${(p.language ?? 'Multi').padEnd(11)} ${formatRelativeDate(p.pushed_at)}`)
              .join('\n')
          );
          return;
        }
        append(
          trimmed,
          'overview/   projects/   skills/   shell/   .contact   README.md   package.json',
          'info'
        );
        return;

      case 'projects': {
        const showAll = args.includes('--all') || args.includes('-a');
        const list = showAll ? projects : projects.filter((p) => p.featured);
        const lines = list.map((p, i) => {
          const idx = String(i + 1).padStart(2, '0');
          const live = p.homepage ? ' [LIVE]' : '';
          return `${idx}. ${p.name.padEnd(26)} ${(p.language ?? 'Multi').padEnd(11)} ★${p.stargazers_count}${live}\n    ${p.tagline}`;
        });
        append(
          trimmed,
          lines.length > 0
            ? `${lines.join('\n')}\n\nTip: run "cat <repo>" to inspect architecture & highlights.`
            : 'No projects found.'
        );
        return;
      }

      case 'cat': {
        if (!argStr) {
          append(trimmed, 'Usage: cat <repo-name>  (e.g., cat LeafSync)', 'error');
          return;
        }
        if (argStr.toLowerCase() === 'readme.md') {
          append(trimmed, `${PROFILE_EXTRAS.role}\n\n${PROFILE_EXTRAS.aboutLines.join('\n\n')}`);
          return;
        }
        if (argStr.toLowerCase() === '.contact') {
          append(
            trimmed,
            `Email : ${PROFILE_EXTRAS.email}\nGitHub: ${PROFILE_EXTRAS.githubUrl}\nLoc   : Dibrugarh University`
          );
          return;
        }
        const match = projects.find((p) => p.name.toLowerCase() === argStr.toLowerCase());
        if (!match) {
          append(trimmed, `cat: ${argStr}: No such repository found. Try "projects --all".`, 'error');
          return;
        }
        onSelectProject(match);
        append(
          trimmed,
          `Opened inspector for ${match.name} (${match.html_url})\nStack: ${match.techStack.join(', ')}`,
          'accent'
        );
        return;
      }

      case 'open': {
        const target = argStr.toLowerCase();
        const paneMap: Record<string, PaneId> = {
          overview: 'overview',
          home: 'overview',
          projects: 'projects',
          stack: 'stack',
          skills: 'stack',
          shell: 'shell',
          contact: 'contact',
        };
        if (paneMap[target]) {
          onNavigate(paneMap[target]);
          append(trimmed, `Switched tmux window to ${paneMap[target]}.`, 'info');
          return;
        }
        const match = projects.find((p) => p.name.toLowerCase() === target);
        if (match) {
          onSelectProject(match);
          append(trimmed, `Opening ${match.name}...`, 'accent');
          return;
        }
        append(trimmed, `open: unknown target "${argStr}". Try overview|projects|stack|contact or a repo name.`, 'error');
        return;
      }

      case 'skills':
      case 'stack':
        append(
          trimmed,
          SKILL_GROUPS.map(
            (g) => `[${g.title}]\n  ` + g.items.map((i) => `${i.name} (${i.level})`).join(' · ')
          ).join('\n\n')
        );
        return;

      case 'github':
        append(
          trimmed,
          [
            `GitHub user : ${data.username}`,
            `URL         : ${data.user.html_url}`,
            `Data source : ${data.source}`,
            `Fetched at  : ${data.fetchedAt}`,
            `Public repos: ${data.user.public_repos}`,
            `Followers   : ${data.user.followers}`,
            `Hint        : run "refresh" or "fetch <username>"`,
          ].join('\n'),
          'info'
        );
        return;

      case 'refresh':
        append(trimmed, `Syncing live GitHub data for ${data.username}...`, 'info');
        await onRefresh();
        append('refresh', `Sync completed.`, 'accent');
        return;

      case 'fetch':
        if (!args[0]) {
          append(trimmed, 'Usage: fetch <github-username>', 'error');
          return;
        }
        append(trimmed, `Fetching public repositories for "${args[0]}"...`, 'info');
        await onSwitchUser(args[0]);
        return;

      case 'contact':
        append(
          trimmed,
          [
            `Email    : ${PROFILE_EXTRAS.email}`,
            `GitHub   : ${PROFILE_EXTRAS.githubUrl}`,
            `Location : Dibrugarh University (open to remote & relocation)`,
            `Status   : Open to backend / cloud opportunities`,
          ].join('\n'),
          'accent'
        );
        return;

      case 'theme': {
        const next = args[0]?.toLowerCase() as ThemeId | undefined;
        const valid = THEMES.map((t) => t.id);
        if (!next || !valid.includes(next)) {
          append(trimmed, `Current theme: ${theme}\nUsage: theme <${valid.join('|')}>`, 'info');
          return;
        }
        onSetTheme(next);
        append(trimmed, `Theme switched to "${next}".`, 'accent');
        return;
      }

      case 'crt': {
        const val = args[0]?.toLowerCase();
        if (val !== 'on' && val !== 'off') {
          append(trimmed, `CRT scanlines are currently ${crtEnabled ? 'ON' : 'OFF'}. Usage: crt <on|off>`, 'info');
          return;
        }
        onSetCrt(val === 'on');
        append(trimmed, `CRT scanlines turned ${val.toUpperCase()}.`, 'accent');
        return;
      }

      case 'history':
        append(
          trimmed,
          cmdHistory.length === 0
            ? '(empty)'
            : cmdHistory.map((c, i) => `${String(i + 1).padStart(3)}  ${c}`).join('\n')
        );
        return;

      case 'uname':
        append(
          trimmed,
          args.includes('-a')
            ? 'Linux dibrugarh-dev 6.12.0-node22 #1 SMP x86_64 Docker/Kubernetes AWS'
            : 'Linux'
        );
        return;

      case 'pwd':
        append(trimmed, '/home/rohit/portfolio');
        return;

      case 'date':
        append(trimmed, new Date().toString());
        return;

      case 'echo':
        append(trimmed, argStr);
        return;

      case 'sudo':
        if (argStr.toLowerCase().includes('hire')) {
          append(
            trimmed,
            [
              '[sudo] password for recruiter: ********',
              '✓ Access granted!',
              `Rohit Yadav is ready for backend & cloud opportunities.`,
              `Reach out directly: ${PROFILE_EXTRAS.email}`,
            ].join('\n'),
            'accent'
          );
          return;
        }
        append(trimmed, `sudo: permission denied — try "sudo hire rohit"`, 'error');
        return;

      default:
        append(
          trimmed,
          `zsh: command not found: ${cmd}. Type "help" to see available commands.`,
          'error'
        );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input;
      setInput('');
      void runCommand(val);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setEntries([]);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = histIdx === -1 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx === -1) return;
      if (histIdx >= cmdHistory.length - 1) {
        setHistIdx(-1);
        setInput('');
      } else {
        const nextIdx = histIdx + 1;
        setHistIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const trimmed = input.trimStart();
      if (!trimmed.includes(' ')) {
        const match = COMMANDS.find((c) => c.startsWith(trimmed.toLowerCase()));
        if (match) setInput(match + ' ');
      } else {
        const [first, rest = ''] = trimmed.split(/\s+/, 2);
        if (first === 'cat' || first === 'open') {
          const match = projects.find((p) =>
            p.name.toLowerCase().startsWith(rest.toLowerCase())
          );
          if (match) setInput(`${first} ${match.name}`);
        } else if (first === 'theme') {
          const match = THEMES.find((t) => t.id.startsWith(rest.toLowerCase()));
          if (match) setInput(`theme ${match.id}`);
        }
      }
    }
  };

  return (
    <div className="pane-enter" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="prompt-line" style={{ marginBottom: '10px' }}>
        <span className="prompt-user">rohit@yadav</span>
        <span className="prompt-path">~/shell</span>
        <span className="prompt-cmd">$ zsh --interactive</span>
        <span className="comment-line"># Tab autocomplete · ↑/↓ history · Ctrl+L clear</span>
      </div>

      <div
        className="shell-container"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="shell-output" ref={outputRef}>
          {entries.map((entry) => (
            <div key={entry.id}>
              <div className="shell-entry-cmd">
                <span className="prompt-user">rohit@yadav:~$</span>
                <span className="prompt-cmd">{entry.command}</span>
              </div>
              <pre className={`shell-entry-out ${entry.tone ?? 'default'}`}>
                {entry.output}
              </pre>
            </div>
          ))}
        </div>

        <div className="shell-suggestions">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="chip"
              onClick={(e) => {
                e.stopPropagation();
                void runCommand(chip);
                inputRef.current?.focus();
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="shell-input-row">
          <span className="prompt-user" style={{ whiteSpace: 'nowrap' }}>
            rohit@yadav:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            className="shell-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='type "help" or "cat LeafSync"...'
            spellCheck={false}
            autoComplete="off"
            aria-label="Interactive terminal command input"
          />
        </div>
      </div>
    </div>
  );
}
