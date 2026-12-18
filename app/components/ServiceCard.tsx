import { ExternalLink } from "lucide-react";
import type { Service } from "@/lib/services";

interface ServiceCardProps {
  service: Service;
  containerState: string | undefined;
}

function extractPort(url: string): string | null {
  if (!url) return null;
  try {
    const { port } = new URL(url);
    return port ? `:${port}` : null;
  } catch {
    const match = url.match(/:(\d+)/);
    return match ? `:${match[1]}` : null;
  }
}

type StatusLabel = "running" | "stopped" | "no monitor";

function getStatusMeta(state: string | undefined): {
  label: StatusLabel;
  dotClass: string;
  textClass: string;
  pulse: boolean;
} {
  if (state === undefined) {
    return {
      label: "no monitor",
      dotClass: "bg-tn-text-secondary",
      textClass: "text-tn-text-secondary",
      pulse: false,
    };
  }
  if (state === "running") {
    return {
      label: "running",
      dotClass: "bg-tn-accent-green status-pulse",
      textClass: "text-tn-accent-green",
      pulse: true,
    };
  }
  return {
    label: "stopped",
    dotClass: "bg-tn-accent-red",
    textClass: "text-tn-accent-red",
    pulse: false,
  };
}

const cardBase = [
  "group relative flex flex-col gap-2 p-3.5 rounded-xl",
  "bg-tn-bg-card border border-tn-border",
  "transition-all duration-150 ease-out",
  "hover:border-tn-accent-blue/40",
  "hover:shadow-[0_0_0_1px_rgba(122,162,247,0.12),0_4px_20px_rgba(122,162,247,0.07)]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tn-accent-blue/50",
  "overflow-hidden",
].join(" ");

function CardInner({
  service,
  containerState,
}: ServiceCardProps) {
  const status = getStatusMeta(containerState);
  const port = extractPort(service.url);
  const hasUrl = service.url !== "";

  return (
    <>
      {/* Hover overlay */}
      {hasUrl && (
        <div
          className={[
            "absolute inset-0 flex items-center justify-center",
            "bg-tn-accent-blue/5 rounded-xl opacity-0",
            "group-hover:opacity-100 transition-opacity duration-150",
            "pointer-events-none select-none z-10",
          ].join(" ")}
          aria-hidden="true"
        >
          <span className="text-xs font-semibold text-tn-accent-blue tracking-wide">
            Abrir →
          </span>
        </div>
      )}

      {/* Row 1: icon + status */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xl leading-none select-none" aria-hidden="true">
          {service.icon}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span
            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${status.dotClass}`}
            aria-hidden="true"
          />
          <span className={`text-[10px] font-medium leading-none ${status.textClass}`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* Row 2: name + port badge */}
      <div className="flex items-center justify-between gap-1.5 min-w-0">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-sm font-semibold text-tn-text-primary leading-snug truncate">
            {service.name}
          </span>
          {hasUrl && (
            <ExternalLink
              size={10}
              className="text-tn-text-secondary flex-shrink-0 opacity-40 group-hover:opacity-70 transition-opacity"
            />
          )}
        </div>
        {port && (
          <span className="flex-shrink-0 text-[10px] font-mono font-medium text-tn-accent-blue/70 bg-tn-accent-blue/10 border border-tn-accent-blue/20 rounded px-1.5 py-0.5 leading-none">
            {port}
          </span>
        )}
      </div>

      {/* Row 3: description */}
      <p className="text-xs text-tn-text-secondary leading-relaxed line-clamp-1">
        {service.description}
      </p>
    </>
  );
}

export default function ServiceCard({ service, containerState }: ServiceCardProps) {
  const hasUrl = service.url !== "";

  if (hasUrl) {
    return (
      <a
        href={service.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cardBase}
        aria-label={`Abrir ${service.name}`}
      >
        <CardInner service={service} containerState={containerState} />
      </a>
    );
  }

  return (
    <div className={cardBase}>
      <CardInner service={service} containerState={containerState} />
    </div>
  );
}
