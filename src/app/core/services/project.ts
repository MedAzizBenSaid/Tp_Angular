import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, take, tap } from 'rxjs/operators';

import { Project } from '../../features/projects/models/project.model';
import { Task, TaskStatus } from '../../features/projects/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  readonly instanceId = Math.random().toString(36).slice(2, 10);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly projects = signal<Project[]>([]);
  readonly error = signal<string | null>(null);

  private readonly projectsSubject = new BehaviorSubject<Project[]>([]);
  private readonly apiUrl = 'http://localhost:3000/projects';
  private loadStarted = false;

  constructor(private readonly http: HttpClient) {
    console.log(`[ProjectService] Instance ID: ${this.instanceId}`);
  }

  getProjects(): Observable<Project[]> {
    if (!this.loadStarted) {
      this.loadStarted = true;
      this.loading.set(true);
      this.http
        .get<Project[]>(this.apiUrl)
        .pipe(
          tap((projects) => {
            this.error.set(null);
            this.setProjects(projects);
          }),
          catchError((error: unknown) => {
            this.error.set(this.getErrorMessage(error));
            this.setProjects([]);
            return of([]);
          }),
          finalize(() => this.loading.set(false)),
          take(1),
        )
        .subscribe();
    }

    return this.projectsSubject.asObservable();
  }

  setProjects(projects: Project[]): void {
    this.projectsSubject.next(projects);
    this.projects.set(projects);
  }

  saveProject(project: Project): Observable<Project> {
    return project.id === 0 ? this.addProject(project) : this.updateProject(project.id, project);
  }

  addProject(project: Project): Observable<Project> {
    const projectToAdd = {
      ...project,
      id: Math.max(0, ...this.projectsSubject.value.map((item) => item.id)) + 1,
    };
    return this.trackSaving(this.http.post<Project>(this.apiUrl, projectToAdd)).pipe(
      tap((savedProject) => {
        this.setProjects([...this.projectsSubject.value, savedProject]);
        this.error.set(null);
      }),
    );
  }

  updateProject(id: number, project: Project): Observable<Project> {
    return this.trackSaving(this.http.patch<Project>(`${this.apiUrl}/${id}`, project)).pipe(
      tap((savedProject) => {
        this.setProjects(this.projectsSubject.value.map((item) => item.id === id ? savedProject : item));
        this.error.set(null);
      }),
    );
  }

  getProjectSnapshot(): Project[] {
    return this.projectsSubject.value;
  }

  saveTask(projectId: number, task: Task): Observable<Project> {
    const project = this.projectsSubject.value.find((item) => item.id === projectId);
    if (!project) {
      throw new Error(`Projet ${projectId} introuvable.`);
    }

    const savedTask = task.id === 0
      ? { ...task, id: Math.max(0, ...project.tasks.map((item) => item.id)) + 1 }
      : task;
    const updatedProject: Project = {
      ...project,
      tasks: project.tasks.some((item) => item.id === savedTask.id)
        ? project.tasks.map((item) => item.id === savedTask.id ? savedTask : item)
        : [...project.tasks, savedTask],
    };

    return this.updateProject(projectId, updatedProject);
  }

  updateTaskStatus(projectId: number, taskId: number, status: TaskStatus): Observable<Project> {
    const project = this.projectsSubject.value.find((item) => item.id === projectId);
    if (!project) {
      throw new Error(`Projet ${projectId} introuvable.`);
    }

    const updatedProject: Project = {
      ...project,
      tasks: project.tasks.map((task) => task.id === taskId ? { ...task, status } : task),
    };

    return this.updateProject(projectId, updatedProject);
  }

  removeProject(projectId: number): void {
    this.projectsSubject.next(
      this.projectsSubject.value.filter((project) => project.id !== projectId),
    );
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error
      ? `Impossible de charger les projets : ${error.message}`
      : 'Impossible de charger les projets.';
  }

  private trackSaving<T>(request: Observable<T>): Observable<T> {
    this.saving.set(true);
    return request.pipe(finalize(() => this.saving.set(false)));
  }
}
