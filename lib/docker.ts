const DOCKER_HOST = process.env.DOCKER_HOST ?? 'http://docker-socket-proxy:2375';

export interface DockerContainer {
  Id: string;
  Names: string[];
  State: string;
  Status: string;
  Ports: Array<{ PrivatePort: number; PublicPort?: number; Type: string }>;
  Image: string;
  Created: number;
}

export interface DockerSystemInfo {
  Containers: number;
  ContainersRunning: number;
  MemTotal: number;
  NCPU: number;
}

export async function fetchContainers(): Promise<DockerContainer[]> {
  const res = await fetch(`${DOCKER_HOST}/v1.40/containers/json?all=1`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Docker API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<DockerContainer[]>;
}

export async function fetchSystemInfo(): Promise<DockerSystemInfo> {
  const res = await fetch(`${DOCKER_HOST}/v1.40/info`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Docker API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<DockerSystemInfo>;
}
