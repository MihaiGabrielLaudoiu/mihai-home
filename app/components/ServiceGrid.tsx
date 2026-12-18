"use client";

import { useState, useMemo } from "react";
import type { Service } from "@/lib/services";
import SearchBar from "./SearchBar";
import ServiceCard from "./ServiceCard";

const GROUP_ORDER = [
  "Sistema",
  "IA & Apps",
  "Cloud & Web",
  "Media & Libros",
  "Red & VPN",
  "Datos & Backup",
  "Passive Income",
] as const;

interface ServiceGridProps {
  services: Service[];
  containerStates: Record<string, string>;
}

function getRunningCount(
  items: Service[],
  containerStates: Record<string, string>
): { running: number; monitored: number } {
  let running = 0;
  let monitored = 0;
  for (const s of items) {
    if (s.container !== undefined) {
      monitored++;
      if (containerStates[s.container] === "running") running++;
    }
  }
  return { running, monitored };
}

export default function ServiceGrid({
  services,
  containerStates,
}: ServiceGridProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [services, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Service[]>();
    for (const s of filtered) {
      const existing = map.get(s.group);
      if (existing) {
        existing.push(s);
      } else {
        map.set(s.group, [s]);
      }
    }
    return GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({
      group: g,
      items: map.get(g) as Service[],
    }));
  }, [filtered]);

  return (
    <div className="space-y-8">
      <div className="flex justify-center">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      {grouped.length === 0 && query !== "" && (
        <div className="text-center py-20 space-y-2">
          <p className="text-tn-text-secondary text-sm">
            No se encontraron servicios para{" "}
            <span className="text-tn-text-primary font-medium">
              &ldquo;{query}&rdquo;
            </span>
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-xs text-tn-accent-blue hover:underline"
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {grouped.map(({ group, items }) => {
        const { running, monitored } = getRunningCount(items, containerStates);
        const showCounter = monitored > 0;

        return (
          <section key={group} aria-label={`Grupo ${group}`}>
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-tn-text-secondary border-b border-tn-border pb-2 mb-3">
              <span>{group}</span>
              {showCounter && (
                <span
                  className={[
                    "font-mono font-bold text-[10px] px-1.5 py-0.5 rounded",
                    running === monitored
                      ? "text-tn-accent-green bg-tn-accent-green/10"
                      : running === 0
                      ? "text-tn-accent-red bg-tn-accent-red/10"
                      : "text-tn-accent-yellow bg-tn-accent-yellow/10",
                  ].join(" ")}
                  title={`${running} de ${monitored} servicios monitorizados en ejecución`}
                >
                  {running}/{monitored}
                </span>
              )}
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {items.map((service) => (
                <ServiceCard
                  key={service.name}
                  service={service}
                  containerState={
                    service.container !== undefined
                      ? containerStates[service.container]
                      : undefined
                  }
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
