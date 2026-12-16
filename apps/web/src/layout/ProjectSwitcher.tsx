import { Check, ChevronsUpDown, FolderKanban, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Project } from '@/features/projects/types/project.types';

interface ProjectSwitcherProps {
  projects: Project[];
  currentId: string | undefined;
  collapsed: boolean;
  onSelect: (projectId: string) => void;
  onShowAll: () => void;
  /** Absent when the signed-in user may not create projects. */
  onCreate?: () => void;
}

export function ProjectSwitcher({ projects, currentId, collapsed, onSelect, onShowAll, onCreate }: ProjectSwitcherProps) {
  const current = projects.find((project) => project.id === currentId);
  const label = current?.name ?? 'Choose a project';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {collapsed ? (
          <Button variant="outline" size="icon" aria-label={`Switch project: ${label}`} title={label}>
            <span className="text-sm font-semibold uppercase">{current ? current.name.slice(0, 1) : <ChevronsUpDown />}</span>
          </Button>
        ) : (
          <Button variant="outline" className="w-full justify-between" aria-label={`Switch project: ${label}`}>
            <span className="truncate">{label}</span>
            <ChevronsUpDown className="text-muted-foreground" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side={collapsed ? 'right' : 'bottom'}
        className="w-60 min-w-(--radix-dropdown-menu-trigger-width)"
      >
        {projects.length > 0 && (
          <>
            <div className="max-h-72 overflow-y-auto">
              {projects.map((project) => (
                <DropdownMenuItem key={project.id} onSelect={() => onSelect(project.id)}>
                  <span className="min-w-0 flex-1 truncate">{project.name}</span>
                  {project.id === currentId && <Check aria-label="Current project" />}
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
          </>
        )}
        {onCreate && (
          <DropdownMenuItem onSelect={onCreate}>
            <Plus /> New project
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={onShowAll}>
          <FolderKanban /> All projects
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
