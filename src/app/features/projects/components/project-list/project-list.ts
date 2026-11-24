import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';

import { Project } from '../../models/project.model';
import { TaskStatus } from '../../models/task.model';
import { PROJECTS } from '../../data/projects.data';
import { ProjectCard } from '../project-card/project-card';
import { ProjectService } from '../../../../core/services/project';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [ProjectCard, FormsModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList {
  projects = signal<Project[]>([]);
  selectedProject?: Project;
  searchTerm = signal('');
  private readonly destroyRef = inject(DestroyRef);
  readonly projectServiceId: string;

  constructor(readonly projectService: ProjectService) {
    this.projectServiceId = projectService.instanceId;
    this.projectService
      .getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((projects) => {
        this.projects.set(projects);
      });
  }

  onProjectSelected(project: Project): void {
    this.selectedProject = project;
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    const updatedProjects = this.projects().map((project) => {
      if (project.id !== event.projectId) {
        return project;
      }

      return {
        ...project,
        tasks: project.tasks.map((task) =>
          task.id !== event.taskId ? task : { ...task, status: event.status },
        ),
      };
    });
    this.projectService.setProjects(updatedProjects);
  }

  filteredProjects = computed(() =>
    this.projects().filter((project) =>
      project.name.toLowerCase().includes(this.searchTerm().toLowerCase()),
    ),
  );

  resetProjects(): void {
    this.projectService.setProjects(PROJECTS);
  }

  removeProject(projectId: number): void {
    this.projectService.removeProject(projectId);
    if (this.selectedProject?.id === projectId) {
      this.selectedProject = undefined;
    }
  }

  addProject(project: Project): void {
    this.projectService.setProjects([...this.projects(), project]);
  }
}
