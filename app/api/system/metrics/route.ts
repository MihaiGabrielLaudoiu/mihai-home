import { NextResponse } from 'next/server';
import os from 'os';
import fs from 'fs';
import { fetchSystemInfo } from '@/lib/docker';

export const dynamic = 'force-dynamic';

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
  return parts.join(' ');
}

export async function GET() {
  try {
    const [dockerInfo, cpuPct] = await Promise.allSettled([
      fetchSystemInfo(),
      getCpuPercent(),
    ]);

    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const loadAvg = os.loadavg();
    const cpuCount = os.cpus().length;
    const uptimeSeconds = Math.floor(os.uptime());

    const diskStats = fs.statfsSync('/');
    const diskTotal = diskStats.bsize * diskStats.blocks;
    const diskFree = diskStats.bsize * diskStats.bavail;
    const diskUsed = diskTotal - diskFree;

    const resolvedCpuPct = cpuPct.status === 'fulfilled' ? cpuPct.value : 0;

    return NextResponse.json({
      mem_total_gb: totalMem / 1024 ** 3,
      mem_used_gb: usedMem / 1024 ** 3,
      mem_free_gb: freeMem / 1024 ** 3,
      mem_used_pct: Math.round((usedMem / totalMem) * 100),
      load_avg_1m: loadAvg[0],
      load_avg_5m: loadAvg[1],
      load_avg_15m: loadAvg[2],
      cpu_count: cpuCount,
      load_pct: Math.min(100, Math.round((loadAvg[0] / cpuCount) * 100)),
      containers_total: dockerInfo.status === 'fulfilled' ? dockerInfo.value.Containers : null,
      containers_running: dockerInfo.status === 'fulfilled' ? dockerInfo.value.ContainersRunning : null,
      disk_total_gb: diskTotal / 1024 ** 3,
      disk_used_gb: diskUsed / 1024 ** 3,
      disk_used_pct: Math.round((diskUsed / diskTotal) * 100),
      cpu_pct: resolvedCpuPct,
      uptime_seconds: uptimeSeconds,
      uptime_human: formatUptime(uptimeSeconds),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
