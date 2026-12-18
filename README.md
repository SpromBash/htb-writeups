# HTB Writeups

Writeups of **Hack The Box** machines (Starting Point and retired), documented step by step.

🌐 **Website:** https://sprombash.github.io/htb-writeups/
🧭 **Portfolio:** https://sprombash.github.io ([repo](https://github.com/SpromBash/SpromBash.github.io)), same design system, menu and footer
💼 **LinkedIn:** www.linkedin.com/in/tecen-diaz

> Publishable content only. No real flags, hashes or passwords — always `<REDACTED>` or the location.

## Machines

| Machine | Difficulty | OS | Key techniques | Date | Web |
|---|---|---|---|---|---|
| [Cap](machines/cap/) | Easy (Retired) | Linux | IDOR · Clear-text FTP in pcap · Password reuse (FTP → SSH) · cap_setuid on Python (GTFOBins) | 2026-12-18 | [read](https://sprombash.github.io/htb-writeups/cap/) |
| [Unified](machines/unified/) | Very Easy (SP) | Linux | Log4Shell (CVE-2021-44228) · Rogue JNDI/LDAP · MongoDB without auth · Admin hash replacement · Credentials in app panel | 2026-12-14 | [read](https://sprombash.github.io/htb-writeups/unified/) |
| [Archetype](machines/archetype/) | Very Easy (SP) | Windows | SMB guest · Credentials in .dtsConfig · MSSQL xp_cmdshell · PowerShell history · psexec | 2026-12-13 | [read](https://sprombash.github.io/htb-writeups/archetype/) |
| [Oopsie](machines/oopsie/) | Very Easy (SP) | Linux | IDOR · Cookie tampering · PHP reverse shell · SUID PATH hijacking | 2026-11-28 | [read](https://sprombash.github.io/htb-writeups/oopsie/) |
| [Vaccine](machines/vaccine/) | Very Easy (SP) | Linux | Anonymous FTP · ZIP/MD5 cracking · PostgreSQL SQLi · sudo vi (GTFOBins) | 2026-11-25 | [read](https://sprombash.github.io/htb-writeups/vaccine/) |
| [Three](machines/three/) | Very Easy (SP) | Linux | Vhosts · S3 bucket misconfig · PHP webshell | 2026-11-23 | [read](https://sprombash.github.io/htb-writeups/three/) |
| [Responder](machines/responder/) | Very Easy (SP) | Windows | LFI · NTLM capture · WinRM | 2026-11-18 | [read](https://sprombash.github.io/htb-writeups/responder/) |

## How it works

The website is not edited by hand: it is **generated** from the Markdown writeups in this
repository and redeployed automatically on every push.

```mermaid
flowchart LR
    A["Markdown writeup<br/>machines/&lt;machine&gt;/README.md"] --> B["git push to main"]
    B --> C["GitHub Actions<br/>deploy.yml"]
    C --> D["Astro + Pagefind<br/>npm run build"]
    D --> E["GitHub Pages"]
```

### Technical decisions

| Decision | Why |
|---|---|
| **Astro** (in `web/`) | Static HTML with almost no JavaScript and full design freedom. It replaced MkDocs Material, which went into maintenance mode in November 2025. |
| **Writeups at the repo root** (`machines/`) | GitHub and the website read the same files. One source of truth, no duplicated content. |
| **Content collection** | Astro reads each writeup's front matter (`title`, `tags`, `date`, `techniques`, optional `video`) and validates it at build time. |
| **Same URLs as before** | Every machine stays at `/<machine>/`, and heading anchors are generated with the same algorithm MkDocs used, so existing links keep working. |
| **Pagefind** | Full-text search index built at build time and served as static files: no server, no third parties. |
| **Self-hosted fonts** | Fonts are served from the site itself (Fontsource), so visitors' IPs are not sent to Google. |
| **GitHub Actions deployment** | Publishing needs no manual step: the push *is* the release. |
| **Shared design tokens** (`web/design-tokens/`) | Colours, fonts, menu and footer come from the portfolio repo, so both sites look like one. `npm run sync:design` refreshes the copy; CI only warns if it drifts. |
| **`/machines.json`** | The build publishes each machine's metadata; the portfolio reads it when it builds (daily), so the writeup list is maintained only here. |
| **Spanish UI, English writeups** | Writeups stay in English (`lang="en"`, labelled EN); navigation and summaries are in Spanish. |

### Problems solved while building it

- **Python and Git not recognized on Windows** — after installing with `winget`, the open
  terminal didn't see the new PATH, and a Microsoft Store alias hijacked `python`.
  Fixed by reopening the terminal and using the `py -m` launcher.
- **Icons rendered as raw text** (MkDocs era) — the `pymdownx.emoji` extension with
  Material's icon index was missing.
- **Workflows failing in 5 seconds** — the job annotation showed the account was locked
  by billing: $0 Actions budgets were blocking usage and couldn't be removed without a
  payment method. After adding one and deleting the budget, deployment worked.
  *Lesson: read the job annotations before touching the config.*
- **Migrating from MkDocs to Astro without breaking links** — Astro slugs headings
  differently (`concepts--tools` vs `concepts-tools`). A small rehype plugin reproduces
  Python-Markdown's algorithm, and `web/scripts/compare-live.mjs` checks URLs, anchors and
  the text of every writeup against the published site.

### Repository structure

```
htb-writeups/
├── machines/                  # the writeups (single source of truth)
│   └── <machine>/
│       ├── README.md          # writeup (front matter: title, tags, date, techniques)
│       ├── video.mp4          # optional short video (no git-lfs; < 100 MiB)
│       └── images/
├── web/                       # the website (Astro)
│   ├── design-tokens/         # shared with the portfolio — do not edit here (npm run sync:design)
│   ├── src/site.ts            # name, role, links and tools — edit here
│   ├── src/content.config.ts  # reads machines/*/README.md
│   ├── src/lib/machines.ts    # front matter → grid, stats, timeline, tags
│   ├── src/pages/             # home, writeup page, tags, tools, about, machines.json…
│   └── scripts/               # compare-live.mjs (URLs/anchors/text vs live), sync-design.mjs
├── .github/workflows/deploy.yml
└── CLAUDE.md                  # rules for the publishing agent
```

### Adding a new machine

1. Create `machines/<machine>/README.md` with its front matter (`title`, `tags`,
   `date`, `techniques`; optional `video`, `poster`).
2. Check it locally: `cd web && npm ci && npm run build` (it fails if the front matter is invalid).
   `npm run dev` shows it at http://localhost:4321/htb-writeups/.
3. `git add`, `git commit`, `git push` — GitHub Actions does the rest: the machine shows
   up on the home grid, the stats, the tags page and the search by itself.
4. The portfolio picks it up on its next daily rebuild (05:17 UTC). To show it right away:
   portfolio repo → *Actions → Deploy site → Run workflow*.

### Changing the shared design or menu

Edit `design-tokens/` in the **portfolio** repo and push it. Then, here: `cd web && npm run sync:design`,
review, commit and push.

---
_Educational documentation. All work done in authorized lab environments._
