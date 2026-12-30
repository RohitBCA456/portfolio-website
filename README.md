# Rohit Yadav — Terminal Portfolio SPA

Interactive tmux / terminal-themed Single Page Application portfolio for **Rohit Yadav (`@RohitBCA456`)**, built with React 19, TypeScript, and Vite.

## Features

- **Live GitHub Sync:** Fetches public profile and repositories from `https://api.github.com/users/RohitBCA456`, caches for 15 minutes in `localStorage`, and gracefully falls back to a verified snapshot if rate-limited or offline.
- **Smart Project Ranking:** Surfaces Rohit's flagship backend, microservices, DevOps, cloud, and full-stack projects (`LeafSync`, `ai-memory-engine`, `NotifyHub`, `load-balancer`, `DockerizeAgent`, `E-commerce`, `service-provider-website`, `AI-playlist-recommender`) with category filters, search, and a `cat README.md` modal inspector (with on-demand live README fetching).
- **Categorized Tech Stack + Live Language Chart:** Verified stack from Rohit's GitHub profile README and repository manifests, plus a live language distribution chart computed from GitHub repos.
- **Interactive Terminal Shell (`3:shell`):** Working command prompt with `Tab` autocomplete, `↑/↓` history, `Ctrl+L` clear, and commands including `help`, `whoami`, `neofetch`, `projects --all|--top`, `cat <repo>`, `open <pane|repo>`, `skills`, `github`, `refresh`, `fetch <username>`, `theme <emerald|amber|tokyo|gruvbox>`, `crt <on|off>`, and `sudo hire rohit`.
- **Switchable Themes & CRT Toggle:** `emerald`, `amber`, `tokyo`, and `gruvbox` themes with persistent `localStorage` preference.
- **Keyboard Navigation:** Press `1–5` to switch tmux panes, `/` to jump to the interactive shell, and `ESC` to close the project modal.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

Deploy the `dist/` output directly to **Vercel**, **Netlify**, or **GitHub Pages**.

## Customizing

- Default GitHub user, profile bio, skills, and curated project highlights live in `src/data/curated.ts`.
- Fallback GitHub snapshot lives in `src/data/snapshot.ts`.
- Pass `?user=<github-username>` in the URL or run `fetch <username>` inside the shell pane to inspect any public GitHub profile live.
# portfolio-website
# portfolio-website
