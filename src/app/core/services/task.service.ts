import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ProjectService } from './project';
import { Task } from '../../features/projects/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly projectService = inject(ProjectService);

  addTask(projectId: number, task: Task): Observable<Task> {
    const project = this.projectService.getProjectSnapshot().find((item) => item.id === projectId);
    if (!project) {
      throw new Error(`Projet ${projectId} introuvable.`);
    }

    const id = Math.max(0, ...this.projectService.getProjectSnapshot().flatMap((item) => item.tasks.map((existing) => existing.id))) + 1;
    const newTask = { ...task, id };
    const updatedProject = { ...project, tasks: [...project.tasks, newTask] };
    return this.projectService.updateProject(projectId, updatedProject).pipe(map(() => newTask));
  }

  updateTask(id: number, task: Task): Observable<Task> {
    const project = this.projectService.getProjectSnapshot().find((item) => item.tasks.some((existing) => existing.id === id));
    if (!project) {
      throw new Error(`Tâche ${id} introuvable.`);
    }

    const updatedTask = { ...task, id };
    const updatedProject = {
      ...project,
      tasks: project.tasks.map((existing) => existing.id === id ? updatedTask : existing),
    };
    return this.projectService.updateProject(project.id, updatedProject).pipe(map(() => updatedTask));
  }
}
