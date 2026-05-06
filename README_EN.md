<p align="center">
  <img src="src\assets\icon_sysu_sign_helper.png" width="80" alt="SYSU Sign-in Helper" />
</p>

<h1 align="center">🦆 SYSU Sign-in Helper</h1>
<p align="center">A pure-frontend sign-in tool for the "Student Check-in" mini-program</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-005f33?logo=vuedotjs" alt="Vue" />
  <img src="https://img.shields.io/badge/Vite-7.3-646cff?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Naive%20UI-2.43-18a058?logo=naiveui" alt="Naive UI" />
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License" />
  <img src="https://img.shields.io/github/actions/workflow/status/rroy233/sysu_signin/ci.yml?label=CI" alt="CI status" />
  <img src="https://img.shields.io/badge/package-bun-14151a?logo=bun" alt="Bun" />
</p>

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https://github.com/rroy233/sysu_signin">
    <img src="https://vercel.com/button" alt="Deploy with Vercel" />
  </a>
</p>

<p align="center">
  <a href="README.md">中文</a>
</p>

## Overview

**SYSU Sign-in Helper** replicates the complete sign-in flow of the WeCom (企业微信) "Student Check-in" mini-program.

## Features

- **Activity Lookup** — Fetch your pending sign-in activities by student ID
- **GPS Sign-in** — Tianditu map picker with campus quick-select and automatic WGS84 → GCJ02 coordinate transform
- **WiFi Validation** — Fill in the WiFi name to satisfy campus WiFi requirements
- **Face Recognition** — Optionally upload a selfie for activities requiring facial verification
- **Debug Mode** — Built-in mock data for testing without a student ID

## Tech Stack

| Category | Choice |
|----------|--------|
| Framework | Vue 3 (Composition API, `<script setup>`) |
| Bundler | Vite |
| UI Library | Naive UI |
| Map | vue-tianditu |
| HTTP | Axios |
| Encryption | crypto-js (AES-128-ECB) |
| Package Manager | Bun |
| Deployment | Vercel |

## Local Development

```bash
# Install dependencies
bun install

# Start dev server
bun run dev

# Lint
bun run lint

# Production build
bun run build
```

In dev mode, `/sign/*` requests are proxied to `facerecog.sysu.edu.cn` via Vite.

## One-Click Deploy

Click the Deploy button above, or do it manually:

1. Fork this repo
2. Import it in [Vercel](https://vercel.com)
3. No environment variables needed — deploy directly

In production, `api/proxy.js` (a Vercel Serverless Function) proxies API requests with spoofed WeChat User-Agent and mini-program Referer headers.

## Contributing

### Submitting an Issue

When [creating an issue](https://github.com/rroy233/sysu_signin/issues/new/choose), choose the appropriate template:

| Template | Purpose |
|----------|---------|
| 🐛 [Bug Report](https://github.com/rroy233/sysu_signin/issues/new?template=bug_report.yml) | Report errors or unexpected behavior |
| ✨ [Feature Request](https://github.com/rroy233/sysu_signin/issues/new?template=feature_request.yml) | Propose a new feature or improvement |
| ❓ [Question](https://github.com/rroy233/sysu_signin/issues/new?template=question.yml) | Ask about usage or configuration |
| 📖 [Documentation Issue](https://github.com/rroy233/sysu_signin/issues/new?template=doc_issue.yml) | Report errors, outdated content, or missing info |

### Submitting a Pull Request

1. Fork the repo and create a new branch
2. Make your changes — ensure `bun run lint` and `bun run build` pass
3. [Create a PR](https://github.com/rroy233/sysu_signin/compare) and fill in the template: describe the change, link related issues, add screenshots
4. Check off the checklist and submit

## Disclaimer

> ⚠️ **Important**

- **Unofficial** — This project is not affiliated with Sun Yat-sen University or WeCom. It is a personal technical project.
- **Client-side only** — All logic runs in the browser. No user data is collected or uploaded to third-party servers.
- **Educational use** — This tool is for technical research and learning only. Do not use it to violate school policies or laws.
- **Own risk** — Users assume all responsibility for any consequences arising from its use.

## License

MIT
