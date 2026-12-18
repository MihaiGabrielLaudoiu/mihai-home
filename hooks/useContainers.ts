'use client';

import useSWR from 'swr';

export interface ContainerInfo {
  id: string;
  name: string;
  state: string;
  status: string;
  ports: number[];
  image: string;
}

const fetcher = (url: string): Promise<ContainerInfo[]> =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });

export function useContainers() {
  const { data, error, isLoading } = useSWR<ContainerInfo[]>(
    '/api/docker/containers',
    fetcher,
    { refreshInterval: 10000 }
  );

  return {
    containers: data ?? [],
    error: error as Error | undefined,
    isLoading,
  };
}
