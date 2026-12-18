// Plan de foco (ikigai 2026-07-08). Actualizar este archivo = actualizar /focus.

export type Status = "done" | "in_progress" | "pending" | "blocked";

export interface WeekItem {
  week: number;
  dates: string;
  artifact: string;
  status: Status;
  note?: string;
}

export interface TierItem {
  name: string;
  action: string;
  status: Status;
  note?: string;
}

export interface Tier {
  name: string;
  description: string;
  items: TierItem[];
}

export const northStar =
  "AI Agent Infrastructure / Harness Engineer — remoto internacional. " +
  "Métrica única: 1 artefacto público shippeado por semana.";

export const rule =
  "Toda tarea debe: shippear artefacto público, facturar, o acercar al empleo. Si no → archivar.";

export const identity = {
  personal: "laudoiu.com — Mihai Gabriel Laudoiu, portfolio + blog en inglés (empleo)",
  company: "kaimancorp.dev — agencia, case studies en español (ingreso puente)",
  pitch: "I make AI agents work every day, not just in the demo.",
};

export const weeks: WeekItem[] = [
  {
    week: 1,
    dates: "8–14 jul",
    artifact: "Repo público `harness` (ai-eval + memoria + scaffolding policy)",
    status: "done",
    note: "Publicado 8 jul: github.com/MihaiGabrielLaudoiu/harness",
  },
  {
    week: 2,
    dates: "15–21 jul",
    artifact: "laudoiu.com viva: portfolio + CV + página del harness",
    status: "in_progress",
    note: "Portfolio rediseñado (visual mayor: design system, view transitions, detalle de proyectos, gate móvil) y desplegado en mihai.laudoiu.com (8 jul); falta: DNS del apex en dashboard CF + refrescar PDFs del CV",
  },
  {
    week: 3,
    dates: "22–28 jul",
    artifact: "Post 1: “Regression tests for your AI agent's worldview” (ai-eval)",
    status: "pending",
    note: "Cross-post: dev.to + HN",
  },
  {
    week: 4,
    dates: "29 jul–4 ago",
    artifact: "Empiezan aplicaciones: 5/semana a roles agent-infra remotos",
    status: "pending",
    note: "Desde aquí, aplicaciones cada semana en paralelo",
  },
  {
    week: 5,
    dates: "5–11 ago",
    artifact: "kaimancorp.dev: case studies (fruteria + webs locales)",
    status: "pending",
  },
  {
    week: 6,
    dates: "12–18 ago",
    artifact: "Post 2: “I deleted 73% of my agent's skills and it got better”",
    status: "pending",
  },
  {
    week: 7,
    dates: "19–25 ago",
    artifact: "Marcus sanitizado: case study técnico (voz + multi-canal)",
    status: "pending",
  },
  {
    week: 8,
    dates: "26 ago–1 sep",
    artifact: "Post 3: “Marcus: a voice assistant that lives in my homelab”",
    status: "pending",
  },
];

export const tiers: Tier[] = [
  {
    name: "Tier 1 — Estrella (publicar)",
    description: "La evidencia que te contrata",
    items: [
      {
        name: "harness (repo público)",
        action: "github.com/MihaiGabrielLaudoiu/harness",
        status: "done",
        note: "Publicado 2026-07-08",
      },
      {
        name: "Marcus / Hermes",
        action: "Case study + repo sanitizable",
        status: "pending",
      },
    ],
  },
  {
    name: "Tier 2 — Escaparate (pulir y congelar)",
    description: "Se pulen una vez, no se retocan más",
    items: [
      { name: "Portfolio", action: "→ laudoiu.com público", status: "pending" },
      {
        name: "fruteria + PaginaWebKaimanCorp",
        action: "→ case studies en kaimancorp.dev",
        status: "pending",
      },
    ],
  },
  {
    name: "Tier 3 — Archivado (sin culpa)",
    description: "ARCHIVED.md creado 8 jul — no retomar sin decisión explícita",
    items: [
      { name: "listandsave", action: "archivado", status: "done" },
      { name: "Nutripulse", action: "archivado", status: "done" },
      { name: "opencode-ai", action: "archivado", status: "done" },
    ],
  },
];

export const cadence = [
  "Mañanas (bloque profundo): el artefacto público de la semana",
  "Tardes: aplicaciones (desde semana 4) · KaimanCorp capado a 1 bloque/semana",
  "Noches / gaming: ocio sin culpa",
];
