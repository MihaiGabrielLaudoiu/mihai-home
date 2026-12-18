import { Cpu, MemoryStick, Container, Activity, Gauge, HardDrive, Clock } from "lucide-react";
import type { SystemMetrics } from "../page";

interface StatsBarProps {
  metrics: SystemMetrics;
}

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-16 h-1 bg-tn-border rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${color} transition-all duration-300`}
        style={{ width: `${Math.min(100, pct)}%` }}
      />
    </div>
  );
}

function getLoadColor(pct: number): string {
  if (pct < 60) return "bg-tn-accent-green";
  if (pct < 85) return "bg-tn-accent-yellow";
  return "bg-tn-accent-red";
}

function getMemColor(pct: number): string {
  if (pct < 70) return "bg-tn-accent-blue";
  if (pct < 88) return "bg-tn-accent-yellow";
  return "bg-tn-accent-red";
}

function getDiskColor(pct: number): string {
  if (pct < 70) return "bg-tn-accent-green";
  if (pct < 88) return "bg-tn-accent-yellow";
  return "bg-tn-accent-red";
}

function getCpuColor(pct: number): string {
  if (pct < 60) return "bg-tn-accent-green";
  if (pct < 85) return "bg-tn-accent-yellow";
  return "bg-tn-accent-red";
}

export default function StatsBar({ metrics }: StatsBarProps) {
  const stats = [
    {
      Icon: Container,
      label: "Containers",
      value: `${metrics.containers_running}`,
      sub: `/ ${metrics.containers_total} total`,
      color: "text-tn-accent-green",
      bar: null,
    },
    {
      Icon: MemoryStick,
      label: "RAM",
      value: `${metrics.mem_used_gb.toFixed(1)} GB`,
      sub: `/ ${metrics.mem_total_gb.toFixed(1)} GB · ${metrics.mem_used_pct}%`,
      color: getMemColor(metrics.mem_used_pct).replace("bg-", "text-"),
      bar: { pct: metrics.mem_used_pct, color: getMemColor(metrics.mem_used_pct) },
    },
    {
      Icon: Cpu,
      label: "Load",
      value: metrics.load_avg_1m.toFixed(2),
      sub: `${metrics.load_pct}% · ${metrics.ncpu} cores`,
      color: getLoadColor(metrics.load_pct).replace("bg-", "text-"),
      bar: { pct: metrics.load_pct, color: getLoadColor(metrics.load_pct) },
    },
    {
      Icon: Activity,
      label: "CPU %",
      value: `${metrics.cpu_pct}%`,
      sub: `real · ${metrics.cpu_count} vCPU`,
      color: getCpuColor(metrics.cpu_pct).replace("bg-", "text-"),
      bar: { pct: metrics.cpu_pct, color: getCpuColor(metrics.cpu_pct) },
    },
    {
      Icon: HardDrive,
      label: "Disco",
      value: `${metrics.disk_used_gb.toFixed(0)} GB`,
      sub: `/ ${metrics.disk_total_gb.toFixed(0)} GB · ${metrics.disk_used_pct}%`,
      color: getDiskColor(metrics.disk_used_pct).replace("bg-", "text-"),
      bar: { pct: metrics.disk_used_pct, color: getDiskColor(metrics.disk_used_pct) },
    },
    {
      Icon: Clock,
      label: "Uptime",
      value: metrics.uptime_human,
      sub: null,
      color: "text-tn-accent-blue",
      bar: null,
    },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {stats.map(({ Icon, label, value, sub, color, bar }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 bg-tn-bg-card border border-tn-border rounded-lg px-3 py-2"
        >
          <Icon size={13} className={color} />
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-semibold ${color} leading-none`}>
                {value}
              </span>
              {sub && (
                <span className="text-xs text-tn-text-secondary leading-none truncate">
                  {sub}
                </span>
              )}
            </div>
            {bar && <ProgressBar pct={bar.pct} color={bar.color} />}
          </div>
        </div>
      ))}
    </div>
  );
}
