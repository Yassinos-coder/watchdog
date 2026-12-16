import { useQuery } from '@tanstack/react-query';
import { projectsService } from '../services/projectsService';

const RELEASE_REFRESH_MS = 10_000;

export const projectKeys = {
  all: ['projects'] as const,
  detail: (projectId: string) => ['projects', projectId] as const,
  releases: (projectId: string) => ['projects', projectId, 'releases'] as const,
};

export function useProjects() {
  return useQuery({ queryKey: projectKeys.all, queryFn: () => projectsService.list() });
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.detail(projectId ?? ''),
    queryFn: () => projectsService.getById(projectId!),
    enabled: Boolean(projectId),
  });
}

/** Refreshes while the page is open so an upload from a build shows up without a reload. */
export function useReleases(projectId: string) {
  return useQuery({
    queryKey: projectKeys.releases(projectId),
    queryFn: () => projectsService.getReleases(projectId),
    refetchInterval: RELEASE_REFRESH_MS,
  });
}

export function useReleaseFiles(projectId: string, version: string, enabled: boolean) {
  return useQuery({
    queryKey: [...projectKeys.releases(projectId), version],
    queryFn: () => projectsService.listReleaseFiles(projectId, version),
    enabled,
  });
}
