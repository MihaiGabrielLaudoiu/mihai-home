import { fetchSystemInfo } from '@/lib/docker';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const info = await fetchSystemInfo();
    return NextResponse.json({
      containers_total: info.Containers,
      containers_running: info.ContainersRunning,
      mem_total_gb: info.MemTotal / (1024 * 1024 * 1024),
      ncpu: info.NCPU,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
