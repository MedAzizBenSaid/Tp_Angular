import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, take, tap } from 'rxjs/operators';

import { Project } from '../../features/projects/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  readonly instanceId = Math.random().toString(36).slice(2, 10);
  readonly loading = signal(false);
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
            this.projectsSubject.next(projects);
          }),
          catchError((error: unknown) => {
            this.error.set(this.getErrorMessage(error));
            this.projectsSubject.next([]);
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
}