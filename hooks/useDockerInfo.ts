'use client';

import useSWR from 'swr';

export interface DockerInfo {
  containers_total: number;
  containers_running: number;
  mem_total_gb: number;
  ncpu: number;
}

const fetcher = (url: string): Promise<DockerInfo> =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });

export function useDockerInfo() {
  const { data, error, isLoading } = useSWR<DockerInfo>(
    '/api/docker/info',
    fetcher,
    { refreshInterval: 30000 }
  );

  return {
    info: data ?? null,
    error: error as Error | undefined,
    isLoading,
  };
}
