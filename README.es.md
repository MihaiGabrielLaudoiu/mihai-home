# mihai-home — Panel de control para Homelab

[English](README.md) | [Español](README.es.md)

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.7-black.svg)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6.svg)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4.svg)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-multi--etapa-2496ED.svg)](https://docker.com)

Un **dashboard Next.js 16 listo para producción** para monitorizar un servidor homelab — contenedores, métricas del sistema y 27+ servicios organizados por grupo. Datos en tiempo real vía SWR, UI responsive con Tailwind CSS 4, y build Docker multi-etapa.

---

## 🎯 Qué es

**mihai-home** se ejecuta en tu servidor (puerto 3080) y te da una única interfaz web para ver todo lo que importa en tu homelab:

- **Métricas del sistema** — CPU, RAM, disco, load average, uptime, contador de contenedores
- **Contenedores Docker** — estado, puertos, imágenes, salud de un vistazo
- **Catálogo de servicios** — 27+ servicios en 7 grupos (Sistema, IA & Apps, Cloud & Web, Media, Red & VPN, Datos & Backup, Passive Income)
- **Búsqueda y filtro** — búsqueda instantánea en todos los servicios
- **Control WhatsApp** — widget de gestión de sesión Baileys

Y está construido con **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, y **SWR** para obtención de datos en tiempo real.

---

## 🏗 Arquitectura

```mermaid
flowchart LR
    subgraph Browser["🌐 Navegador (Next.js + Tailwind)"]
        UI["Dashboard\nStatsBar | ServiceGrid | WaControl"]
        SWR["SWR polling\n/api/system/metrics\n/api/system/containers"]
    end

    subgraph API["⚡ Rutas API Next.js (app/api/)"]
        METRICS["GET /api/system/metrics\nos.cpus, fs.statfs, os.loadavg"]
        CONTAINERS["GET /api/system/containers\nDocker Engine API via socket proxy"]
        WA["GET/POST /api/wa\nSesión WhatsApp Baileys"]
    end

    subgraph Backend["🐳 Servidor"]
        DOCKER_PROXY[("Proxy socket Docker\n(solo lectura)")]
        CONTAINERS_RUN[("Contenedores\n50+ servicios")]
        HOST_OS["Host OS\nMétricas Linux"]
    end

    UI --> SWR
    SWR --> METRICS
    SWR --> CONTAINERS
    SWR --> WA
    METRICS --> HOST_OS
    CONTAINERS --> DOCKER_PROXY
    DOCKER_PROXY --> CONTAINERS_RUN
```

**Flujo de datos:**
1. Navegador carga dashboard → SWR obtiene `/api/system/metrics`, `/api/system/containers` cada 10s
2. Rutas API consultan host OS (`os.cpus`, `fs.statfs`, `os.loadavg`) + proxy socket Docker → devuelven JSON
3. UI actualiza reactivamente: StatsBar (6 métricas con barras de progreso), ServiceGrid (27 servicios en 7 grupos), WaControl (emparejamiento WhatsApp)
4. Búsqueda filtra servicios en cliente al instante

---

## 📦 Stack Tecnológico (real, desde el código)

| Capa | Tecnología | Propósito |
|------|------------|-----------|
| **Framework** | Next.js 16.2.7 (App Router) | React SSR + rutas API |
| **UI** | React 19.2.4 + TypeScript 5 | Componentes, tipado seguro |
| **Estilos** | Tailwind CSS 4 + PostCSS | Utility-first, tema oscuro |
| **Obtención datos** | SWR 2.4.1 | Stale-while-revalidate polling |
| **Iconos** | Lucide React 1.17.0 | Set de iconos consistente |
| **Métricas sistema** | Módulos Node.js `os`, `fs` | CPU, RAM, disco, carga, uptime |
| **Control Docker** | Docker Engine API (via proxy) | Lista contenedores, estado, puertos |
| **WhatsApp** | Baileys (via `/api/wa`) | Emparejamiento sesión, QR, estado |
| **Build** | Next.js standalone output | Imagen Docker mínima |
| **Contenedor** | Dockerfile multi-etapa | deps → builder → runner (node:22-alpine) |
| **Licencia** | **AGPL-3.0** | Copyleft para uso en red |

---

## 🚀 Inicio Rápido

### Docker (recomendado)

```bash
# 1. Clonar
git clone https://github.com/MihaiGabrielLaudoiu/mihai-home.git
cd mihai-home

# 2. Build y ejecutar
docker build -t mihai-home .
docker run -d --name mihai-home \
  --network agents_agents_net \
  -p 3080:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  mihai-home

# Dashboard en http://SERVER_IP:3080
```

> **Nota:** Requiere acceso solo-lectura al socket Docker via `docker-socket-proxy` o montaje directo. El contenedor debe compartir la red Docker (`agents_agents_net`) para alcanzar el proxy.

### Desarrollo local

```bash
# Requisitos: Node.js 22+, Docker corriendo localmente con socket proxy
npm install

# Variables de entorno (si se necesitan)
export DOCKER_HOST=tcp://localhost:2375  # docker-socket-proxy

# Ejecutar servidor dev
npm run dev
# Dashboard en http://localhost:3000
```

---

## 📡 Endpoints API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/` | Dashboard HTML (Next.js SSR) |
| `GET` | `/api/system/metrics` | Métricas sistema (CPU, RAM, disco, carga, uptime, contenedores) |
| `GET` | `/api/system/containers` | Todos los contenedores Docker (id, nombre, estado, status, puertos, imagen) |
| `GET` | `/api/wa` | Estado sesión WhatsApp Baileys |
| `POST` | `/api/wa` | Acciones WhatsApp (pair, logout, restart) |

**Ejemplo respuesta** (`/api/system/metrics`):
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

## 🖼 Capturas (reales, desde servidor en producción)

| Dashboard — Métricas sistema y Servicios |
|:---------------------------------------:|
| ![Dashboard](docs/screenshots/mihai-home-dashboard.png) |

> Capturada a 1440×900 desde el servidor real (puerto 3080). Ver `docs/screenshots/` para PNG a tamaño completo.

---

## 🐳 Despliegue

### Build Docker multi-etapa

```dockerfile
# Stage 1: deps — npm ci (frozen lockfile)
# Stage 2: builder — npm run build (Next.js standalone output)
# Stage 3: runner — node:22-alpine, usuario no-root, solo standalone + static
```

**Build:**
```bash
docker build -t mihai-home .
```

**Ejecutar (producción):**
```bash
docker run -d --name mihai-home \
  --network agents_agents_net \
  -p 3080:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  --restart unless-stopped \
  mihai-home
```

### docker-compose (alternativa)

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

## 🔒 Notas de Seguridad

- **Socket Docker solo-lectura** — solo lista/inspecciona contenedores via proxy; sin exec, sin build, sin pull de imágenes
- **Contenedor non-root** — corre como usuario `nextjs` (UID 1000)
- **Sin secretos en repo** — `.env*` en gitignore; config via entorno
- **Aislamiento de red** — solo en `agents_agents_net` (compartido con socket proxy)
- **AGPL-3.0** — si expones esto en red, debes ofrecer el código fuente

---

## 📁 Estructura del Proyecto

```
mihai-home/
├── app/
│   ├── api/
│   │   ├── system/
│   │   │   ├── metrics/route.ts     # GET → SystemMetrics
│   │   │   └── containers/route.ts  # GET → ContainerInfo[]
│   │   └── wa/route.ts              # GET/POST → WhatsApp Baileys
│   ├── components/
│   │   ├── StatsBar.tsx             # 6 tarjetas métricas con barras progreso
│   │   ├── ServiceGrid.tsx          # 27 servicios, 7 grupos, búsqueda
│   │   ├── ServiceCard.tsx          # Tarjeta servicio individual
│   │   ├── SearchBar.tsx            # Input búsqueda cliente
│   │   └── WaControl.tsx            # WhatsApp pairing QR/estado
│   ├── lib/
│   │   ├── docker.ts                # fetchContainers, fetchSystemInfo
│   │   └── services.ts              # Catálogo Service[] (27 entradas)
│   ├── page.tsx                     # Server component, fetch + render
│   ├── layout.tsx                   # Layout raíz, fuentes, globals.css
│   └── globals.css                  # Tailwind 4 + tema custom (tn-*)
├── public/                          # favicon.ico
├── Dockerfile                       # Multi-etapa (deps → builder → runner)
├── next.config.ts                   # output: 'standalone', eslint ignore
├── package.json                     # Next 16, React 19, SWR, Lucide, Tailwind 4
├── tsconfig.json                    # Strict, path aliases (@/*)
└── README.md                        # Este archivo
```

---

## 🎨 Tema y Personalización

Tema Tailwind custom (`tn-*` prefix) en `globals.css`:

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

Todos los colores usan variables CSS → fácil rebranding.

---

## 📄 Licencia

**GNU Affero General Public License v3.0 (AGPL-3.0)**

Ver [LICENSE](LICENSE) para texto completo. Esta licencia exige que si ejecutas una versión modificada en red, ofrezcas el código fuente correspondiente a los usuarios.

---

## 👤 Contacto

Mihai Gabriel Laudoiu — mihai@laudoiu.com

---

## 📅 Origen

- **Inicio:** Junio 2026
- **Servidor:** 192.168.0.250 (home lab)
- **Estado:** Corriendo en producción (puerto 3080, 50+ contenedores monitorizados)

---

## Selector

[English](README.md) | [Español](README.es.md)
