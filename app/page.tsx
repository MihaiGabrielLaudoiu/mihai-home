import StatsBar from "./components/StatsBar";
import ServiceGrid from "./components/ServiceGrid";
import WaControl from "./components/WaControl";
import { services } from "@/lib/services";
import { fetchContainers, fetchSystemInfo } from "@/lib/docker";
import os from "os";
import fs from "fs";

function getCpuPercent(): Promise<number> {
  return new Promise((resolve) => {
    const start = os.cpus();
    setTimeout(() => {
      const end = os.cpus();
      let idleDelta = 0;
      let totalDelta = 0;
      for (let i = 0; i < start.length; i++) {
        const sTotal = Object.values(start[i].times).reduce((a, b) => a + b, 0);
        const eTotal = Object.values(end[i].times).reduce((a, b) => a + b, 0);
        idleDelta += end[i].times.idle - start[i].times.idle;
        totalDelta += eTotal - sTotal;
      }
      resolve(totalDelta === 0 ? 0 : Math.round((1 - idleDelta / totalDelta) * 100));
    }, 100);
  });
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  parts.push(`${m}m`);
  return parts.join(" ");
}

export interface ContainerInfo {
  id: string;
  name: string;
  state: string;
  status: string;
  ports: number[];
  image: string;
}

export interface SystemMetrics {
  containers_total: number;
  containers_running: number;
  mem_total_gb: number;
  mem_used_gb: number;
  mem_used_pct: number;
  load_avg_1m: number;
  load_pct: number;
  cpu_count: number;
  ncpu: number;
  disk_total_gb: number;
  disk_used_gb: number;
  disk_used_pct: number;
  cpu_pct: number;
  uptime_seconds: number;
  uptime_human: string;
}

async function fetchAllData(): Promise<{
  containers: ContainerInfo[];
  metrics: SystemMetrics | null;
}> {
  const [containersResult, dockerInfoResult, cpuPctResult] =
    await Promise.allSettled([
      fetchContainers().then((raw) =>
        raw.map((c) => ({
          id: c.Id.slice(0, 12),
          name: (c.Names[0] ?? c.Id).replace(/^\//, ""),
          state: c.State,
          status: c.Status,
          ports: c.Ports.filter((p) => p.PublicPort !== undefined).map(
            (p) => p.PublicPort as number
          ),
          image: c.Image,
        }))
      ),
      fetchSystemInfo(),
      getCpuPercent(),
    ]);

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const loadAvg = os.loadavg();
  const cpuCount = os.cpus().length;
  const uptimeSeconds = Math.floor(os.uptime());

  const diskStats = fs.statfsSync("/");
  const diskTotal = diskStats.bsize * diskStats.blocks;
  const diskFree = diskStats.bsize * diskStats.bavail;
  const diskUsed = diskTotal - diskFree;

  const dockerInfo =
    dockerInfoResult.status === "fulfilled" ? dockerInfoResult.value : null;
  const cpuPct = cpuPctResult.status === "fulfilled" ? cpuPctResult.value : 0;

  const metrics: SystemMetrics = {
    containers_total: dockerInfo?.Containers ?? 0,
    containers_running: dockerInfo?.ContainersRunning ?? 0,
    mem_total_gb: totalMem / 1024 ** 3,
    mem_used_gb: usedMem / 1024 ** 3,
    mem_used_pct: Math.round((usedMem / totalMem) * 100),
    load_avg_1m: Math.round(loadAvg[0] * 100) / 100,
    load_pct: Math.min(100, Math.round((loadAvg[0] / cpuCount) * 100)),
    cpu_count: cpuCount,
    ncpu: dockerInfo?.NCPU ?? cpuCount,
    disk_total_gb: diskTotal / 1024 ** 3,
    disk_used_gb: diskUsed / 1024 ** 3,
    disk_used_pct: Math.round((diskUsed / diskTotal) * 100),
    cpu_pct: cpuPct,
    uptime_seconds: uptimeSeconds,
    uptime_human: formatUptime(uptimeSeconds),
  };

  return {
    containers:
      containersResult.status === "fulfilled" ? containersResult.value : [],
    metrics,
  };
}

export default async function Home() {
  const { containers, metrics } = await fetchAllData();

  const containerStates: Record<string, string> = Object.fromEntries(
    containers.map((c) => [c.name, c.state])
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b border-tn-border bg-tn-bg-secondary px-6 py-4">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-tn-text-primary">
                mihaiserver
              </h1>
              {metrics && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-tn-bg-card border border-tn-border">
                  <span className="w-1.5 h-1.5 rounded-full bg-tn-accent-green status-pulse" />
                  <span className="text-tn-accent-green font-semibold">
                    {metrics.containers_running}/{metrics.containers_total}
                  </span>
                  <span className="text-tn-text-secondary">containers</span>
                </span>
              )}
            </div>
            <a
              href="/focus"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-tn-bg-card border border-tn-border text-tn-accent-blue hover:border-tn-accent-blue transition-colors"
            >
              🎯 Focus
            </a>
          </div>
          {metrics && <StatsBar metrics={metrics} />}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 space-y-6">
        <WaControl />
        <ServiceGrid services={services} containerStates={containerStates} />
      </main>

      <footer className="border-t border-tn-border bg-tn-bg-secondary px-6 py-3">
        <div className="max-w-7xl mx-auto text-center text-xs text-tn-text-secondary">
          {metrics
            ? `${metrics.ncpu} vCPU · ${metrics.mem_used_gb.toFixed(1)}/${metrics.mem_total_gb.toFixed(1)} GB RAM · load ${metrics.load_avg_1m} · ${metrics.containers_running} servicios activos`
            : "mihaiserver homelab dashboard"}
        </div>
      </footer>
    </div>
  );
}
