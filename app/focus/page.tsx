import Link from "next/link";
import {
  northStar,
  rule,
  identity,
  weeks,
  tiers,
  cadence,
  type Status,
} from "@/lib/focus";

export const metadata = { title: "Focus — mihaiserver" };

const statusStyle: Record<Status, { dot: string; text: string; label: string }> = {
  done: { dot: "bg-tn-accent-green", text: "text-tn-accent-green", label: "hecho" },
  in_progress: { dot: "bg-tn-accent-yellow", text: "text-tn-accent-yellow", label: "en curso" },
  pending: { dot: "bg-tn-text-secondary", text: "text-tn-text-secondary", label: "pendiente" },
  blocked: { dot: "bg-tn-accent-red", text: "text-tn-accent-red", label: "bloqueado" },
};

function StatusBadge({ status }: { status: Status }) {
  const s = statusStyle[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      <span className={s.text}>{s.label}</span>
    </span>
  );
}

export default function FocusPage() {
  const done = weeks.filter((w) => w.status === "done").length;
  const current = weeks.find((w) => w.status !== "done");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b border-tn-border bg-tn-bg-secondary px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-tn-text-secondary hover:text-tn-text-primary text-sm"
            >
              ← mihaiserver
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-tn-text-primary">
              🎯 Focus
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-tn-bg-card border border-tn-border">
            <span className="text-tn-accent-blue font-semibold">
              {done}/{weeks.length}
            </span>
            <span className="text-tn-text-secondary">artefactos shippeados</span>
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 space-y-8">
        <section className="rounded-lg border border-tn-border bg-tn-bg-card p-5 space-y-2">
          <p className="text-tn-text-primary font-semibold">{northStar}</p>
          <p className="text-sm text-tn-text-secondary">{rule}</p>
          <p className="text-sm text-tn-accent-blue italic">“{identity.pitch}”</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-tn-text-primary">
            Semana a semana{" "}
            {current && (
              <span className="text-sm font-normal text-tn-accent-yellow">
                · ahora: semana {current.week}
              </span>
            )}
          </h2>
          <div className="rounded-lg border border-tn-border overflow-hidden">
            {weeks.map((w) => (
              <div
                key={w.week}
                className={`flex items-start gap-4 px-4 py-3 border-b border-tn-border last:border-b-0 ${
                  w.status === "in_progress" ? "bg-tn-bg-card" : "bg-tn-bg-secondary"
                }`}
              >
                <div className="w-20 shrink-0">
                  <div className="text-tn-text-primary text-sm font-semibold">
                    S{w.week}
                  </div>
                  <div className="text-tn-text-secondary text-xs">{w.dates}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-tn-text-primary">{w.artifact}</div>
                  {w.note && (
                    <div className="text-xs text-tn-text-secondary mt-0.5">{w.note}</div>
                  )}
                </div>
                <StatusBadge status={w.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-tn-text-primary">Proyectos por tier</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {tiers.map((t) => (
              <div
                key={t.name}
                className="rounded-lg border border-tn-border bg-tn-bg-card p-4 space-y-3"
              >
                <div>
                  <h3 className="text-sm font-semibold text-tn-text-primary">{t.name}</h3>
                  <p className="text-xs text-tn-text-secondary">{t.description}</p>
                </div>
                <ul className="space-y-2">
                  {t.items.map((it) => (
                    <li key={it.name} className="text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-tn-text-primary truncate">{it.name}</span>
                        <StatusBadge status={it.status} />
                      </div>
                      <div className="text-xs text-tn-text-secondary">{it.action}</div>
                      {it.note && (
                        <div className="text-xs text-tn-accent-yellow">{it.note}</div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-tn-border bg-tn-bg-card p-4 space-y-2">
            <h3 className="text-sm font-semibold text-tn-text-primary">Identidad</h3>
            <p className="text-xs text-tn-text-secondary">{identity.personal}</p>
            <p className="text-xs text-tn-text-secondary">{identity.company}</p>
          </div>
          <div className="rounded-lg border border-tn-border bg-tn-bg-card p-4 space-y-2">
            <h3 className="text-sm font-semibold text-tn-text-primary">Cadencia</h3>
            <ul className="space-y-1">
              {cadence.map((c) => (
                <li key={c} className="text-xs text-tn-text-secondary">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-tn-border bg-tn-bg-secondary px-6 py-3">
        <div className="max-w-5xl mx-auto text-center text-xs text-tn-text-secondary">
          Plan ikigai 2026-07-08 · runway 3–6 meses · editar en lib/focus.ts
        </div>
      </footer>
    </div>
  );
}
