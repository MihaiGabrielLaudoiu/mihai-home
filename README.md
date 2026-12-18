# mihai-home — Homelab Dashboard

[English](README.md) | [Español](README.es.md)

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.7-black.svg)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6.svg)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4.svg)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED.svg)](https://docker.com)

A production-ready **Next.js 16 dashboard** for monitoring a homelab server — containers, system metrics, and 27+ services organized by group. Real-time data via SWR, responsive UI with Tailwind CSS 4, and Docker multi-stage build.

---

## 🎯 What it is

**mihai-home** runs on your server (port 3080) and gives you a single web UI to see everything that matters in your homelab:

- **System metrics** — CPU, RAM, disk, load average, uptime, container count
- **Docker containers** — status, ports, images, one-glance health
- **Service catalog** — 27+ services across 7 groups (Sistema, IA & Apps, Cloud & Web, Media, Red & VPN, Datos & Backup, Passive Income)
- **Search & filter** — instant search across all services
- **WhatsApp control** — Baileys session management widget

And it's built with **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, and **SWR** for real-time data fetching.

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Browser["🌐 Browser (Next.js + Tailwind)"]
        UI["Dashboard\nStatsBar | ServiceGrid | WaControl"]
        SWR["SWR polling\n/api/system/metrics\n/api/system/containers"]
    end

    subgraph API["⚡ Next.js API Routes (app/api/)"]
        METRICS["GET /api/system/metrics\nos.cpus, fs.statfs, os.loadavg"]
        CONTAINERS["GET /api/system/containers\nDocker Engine API via socket proxy"]
        WA["GET/POST /api/wa\nBaileys WhatsApp session"]
    end

    subgraph Backend["🐳 Server"]
        DOCKER_PROXY[("Docker socket proxy\n(read-only)")]
        CONTAINERS_RUN[("Containers\n50+ services")]
        HOST_OS["Host OS\nLinux metrics"]
    end

    UI --> SWR
    SWR --> METRICS
    SWR --> CONTAINERS
    SWR --> WA
    METRICS --> HOST_OS
    CONTAINERS --> DOCKER_PROXY
    DOCKER_PROXY --> CONTAINERS_RUN
```

**Data flow:**
1. Browser loads dashboard → SWR fetches `/api/system/metrics`, `/api/system/containers` every 10s
2. API routes query host OS (`os.cpus`, `fs.statfs`, `os.loadavg`) + Docker socket proxy → return JSON
3. UI updates reactively: StatsBar (6 metrics with progress bars), ServiceGrid (27 services in 7 groups), WaControl (WhatsApp pairing)
4. Search filters services client-side instantly

---

## 📦 Tech Stack (real, from code)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Framework** | Next.js 16.2.7 (App Router) | React SSR + API routes |
| **UI** | React 19.2.4 + TypeScript 5 | Components, type safety |
| **Styling** | Tailwind CSS 4 + PostCSS | Utility-first, dark theme |
| **Data fetching** | SWR 2.4.1 | Stale-while-revalidate polling |
| **Icons** | Lucide React 1.17.0 | Consistent icon set |
| **System metrics** | Node.js `os`, `fs` modules | CPU, RAM, disk, load, uptime |
| **Docker control** | Docker Engine API (via proxy) | Container list, status, ports |
| **WhatsApp** | Baileys (via `/api/wa`) | Session pairing, QR, status |
| **Build** | Next.js standalone output | Minimal Docker image |
| **Container** | Multi-stage Dockerfile | deps → builder → runner (node:22-alpine) |
| **License** | **AGPL-3.0** | Copyleft for network use |

---

## 🚀 Quick Start

### Docker (recommended)

```bash
# 1. Clone
git clone https://github.com/MihaiGabrielLaudoiu/mihai-home.git
cd mihai-home

# 2. Build & run
docker build -t mihai-home .
docker run -d --name mihai-home \
  --network agents_agents_net \
  -p 3080:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  mihai-home

# Dashboard at http://SERVER_IP:3080
```

> **Note:** Requires read-only Docker socket access via `docker-socket-proxy` or direct mount. The container must share the Docker network (`agents_agents_net`) to reach the proxy.

### Local development

```bash
# Requirements: Node.js 22+, Docker running locally with socket proxy
npm install

# Set env (if needed)
export DOCKER_HOST=tcp://localhost:2375  # docker-socket-proxy

# Run dev server
npm run dev
# Dashboard at http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Dashboard HTML (Next.js SSR) |
| `GET` | `/api/system/metrics` | System metrics (CPU, RAM, disk, load, uptime, container counts) |
| `GET` | `/api/system/containers` | All Docker containers (id, name, state, status, ports, image) |
| `GET` | `/api/wa` | WhatsApp Baileys session status |
| `POST` | `/api/wa` | WhatsApp actions (pair, logout, restart) |

**Example response** (`/api/system/metrics`):
```json
{
  "containers_total": 52,
  "containers_running": 48,
  "mem_total_gb": 32.0,
  "mem_used_gb": 8.2,
  "mem_used_pct": 25,
  "load_avg_1m": 0.45,
  "load_pct": 12,
  "cpu_count": 4,
  "ncpu": 4,
  "disk_total_gb": 1024,
  "disk_used_gb": 312,
  "disk_used_pct": 30,
  "cpu_pct": 15,
  "uptime_seconds": 1234567,
  "uptime_human": "14d 6h 32m"
}
```

---

## 🖼 Screenshots (real, from production server)

| Dashboard — System metrics & Services |
|:-------------------------------------:|
| ![Dashboard](docs/screenshots/mihai-home-dashboard.png) |

> Captured at 1440×900 from the live server (port 3080). See `docs/screenshots/` for full-size PNG.

---

## 🐳 Deployment

### Docker multi-stage build

```dockerfile
# Stage 1: deps — npm ci (frozen lockfile)
# Stage 2: builder — npm run build (Next.js standalone output)
# Stage 3: runner — node:22-alpine, non-root user, only standalone + static
```

**Build:**
```bash
docker build -t mihai-home .
```

**Run (production):**
```bash
docker run -d --name mihai-home \
  --network agents_agents_net \
  -p 3080:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  --restart unless-stopped \
  mihai-home
```

### docker-compose (alternative)

```yaml
services:
  mihai-home:
    build: .
    container_name: mihai-home
    ports:
      - "3080:3000"
    networks:
      - agents_agents_net
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    restart: unless-stopped

networks:
  agents_agents_net:
    external: true
```

---

## 🔒 Security Notes

- **Read-only Docker socket** — only container list/inspect via socket proxy; no exec, no build, no image pull
- **Non-root container** — runs as `nextjs` user (UID 1000)
- **No secrets in repo** — `.env*` gitignored; config via environment
- **Network isolation** — only on `agents_agents_net` (shared with socket proxy)
- **AGPL-3.0** — if you expose this over a network, you must offer source

---

## 📁 Project Structure

```
mihai-home/
├── app/
│   ├── api/
│   │   ├── system/
│   │   │   ├── metrics/route.ts     # GET → SystemMetrics
│   │   │   └── containers/route.ts  # GET → ContainerInfo[]
│   │   └── wa/route.ts              # GET/POST → WhatsApp Baileys
│   ├── components/
│   │   ├── StatsBar.tsx             # 6 metric cards with progress bars
│   │   ├── ServiceGrid.tsx          # 27 services, 7 groups, search
│   │   ├── ServiceCard.tsx          # Individual service card
│   │   ├── SearchBar.tsx            # Client-side search input
│   │   └── WaControl.tsx            # WhatsApp pairing QR/status
│   ├── lib/
│   │   ├── docker.ts                # fetchContainers, fetchSystemInfo
│   │   └── services.ts              # Service[] catalog (27 entries)
│   ├── page.tsx                     # Server component, fetches + renders
│   ├── layout.tsx                   # Root layout, fonts, globals.css
│   └── globals.css                  # Tailwind 4 + custom theme (tn-*)
├── public/                          # favicon.ico
├── Dockerfile                       # Multi-stage (deps → builder → runner)
├── next.config.ts                   # output: 'standalone', eslint ignore
├── package.json                     # Next 16, React 19, SWR, Lucide, Tailwind 4
├── tsconfig.json                    # Strict, path aliases (@/*)
└── README.md                        # This file
```

---

## 🎨 Theme & Customization

Custom Tailwind theme (`tn-*` prefix) in `globals.css`:

```css
:root {
  --tn-bg: #0a0f0a;
  --tn-bg-elev: #0f150f;
  --tn-bg-card: rgba(15,21,15,0.8);
  --tn-border: rgba(93,240,138,0.12);
  --tn-text: #c7e6cf;
  --tn-text-secondary: #7fa588;
  --tn-accent-green: #5df08a;
  --tn-accent-blue: #5cc9e6;
  --tn-accent-yellow: #e8a33d;
  --tn-accent-red: #ff6b5b;
}
```

All colors use CSS variables → easy to rebrand.

---

## 📄 License

**GNU Affero General Public License v3.0 (AGPL-3.0)**

See [LICENSE](LICENSE) for full text. This license requires that if you run a modified version over a network, you must offer the corresponding source code to users.

---

## 👤 Contact

Mihai Gabriel Laudoiu — mihai@laudoiu.com

---

## 📅 Origin

- **Started:** June 2026
- **Server:** 192.168.0.250 (home lab)
- **Status:** Running in production (port 3080, 50+ containers monitored)

---

## Selector

[English](README.md) | [Español](README.es.md)
