import { fetchContainers } from '@/lib/docker';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const raw = await fetchContainers();
    const containers = raw.map((c) => ({
      id: c.Id.slice(0, 12),
      name: (c.Names[0] ?? c.Id).replace(/^\//, ''),
      state: c.State,
      status: c.Status,
      ports: c.Ports.filter((p) => p.PublicPort !== undefined).map((p) => p.PublicPort as number),
      image: c.Image,
    }));
    return NextResponse.json(containers);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
