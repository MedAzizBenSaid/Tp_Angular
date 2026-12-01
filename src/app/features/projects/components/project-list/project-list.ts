import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';

import { Project } from '../../models/project.model';
import { TaskStatus } from '../../models/task.model';
import { PROJECTS } from '../../data/projects.data';
import { ProjectCard } from '../project-card/project-card';
import { ProjectService } from '../../../../core/services/project';
import { ProjectForm } from '../project-form/project-form';
import { Task } from '../../models/task.model';
import { TaskService } from '../../../../core/services/task.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [ProjectCard, ProjectForm, FormsModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList {
  projects = signal<Project[]>([]);
  selectedProject?: Project;
  searchTerm = signal('');
  showProjectForm = signal(false);
  editingProject = signal<Project | null>(null);
  projectSaveRevision = signal(0);
  taskSaveAck = signal<{ projectId: number; revision: number } | null>(null);
  saveMessage = signal<string | null>(null);
  private readonly destroyRef = inject(DestroyRef);
  private readonly taskService = inject(TaskService);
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

  openProjectForm(project: Project | null = null): void {
    this.editingProject.set(project);
    this.showProjectForm.set(true);
  }

  onProjectSaved(project: Project): void {
    const wasEditing = project.id !== 0;
    this.projectService.error.set(null);
    this.saveMessage.set(null);

    this.projectService.saveProject(project).subscribe({
      next: () => {
        this.saveMessage.set(wasEditing ? 'Projet modifié avec succès.' : 'Projet ajouté avec succès.');
        if (wasEditing) {
          this.showProjectForm.set(false);
          this.editingProject.set(null);
        } else {
          this.projectSaveRevision.update((revision) => revision + 1);
        }
      },
      error: (error: unknown) => this.showSaveError(error),
    });
  }

  onTaskSaved(event: { projectId: number; task: Task }): void {
    this.projectService.error.set(null);
    this.saveMessage.set(null);
    try {
      const request = event.task.id === 0
        ? this.taskService.addTask(event.projectId, event.task)
        : this.taskService.updateTask(event.task.id, event.task);
      request.subscribe({
        next: () => {
          this.taskSaveAck.update((ack) => ({
            projectId: event.projectId,
            revision: (ack?.revision ?? 0) + 1,
          }));
          this.saveMessage.set(event.task.id === 0 ? 'Tâche ajoutée avec succès.' : 'Tâche modifiée avec succès.');
        },
        error: (error: unknown) => this.showSaveError(error),
      });
    } catch (error) {
      this.showSaveError(error);
    }
  }

  private showSaveError(error: unknown): void {
    this.saveMessage.set(null);
    this.projectService.error.set(
      error instanceof Error ? error.message : 'Impossible d’enregistrer les modifications.',
    );
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.projectService.error.set(null);
    this.saveMessage.set(null);
    try {
      this.projectService.updateTaskStatus(event.projectId, event.taskId, event.status).subscribe({
        next: () => this.saveMessage.set('Statut de la tâche mis à jour.'),
        error: (error: unknown) => this.showSaveError(error),
      });
    } catch (error) {
      this.showSaveError(error);
    }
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
