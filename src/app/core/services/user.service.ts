
import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, tap } from 'rxjs/operators';

import { User } from '../../features/projects/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  readonly instanceId = Math.random().toString(36).slice(2, 10);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly apiUrl = 'http://localhost:3000/users';
  private usersRequest?: Observable<User[]>;

  constructor(private readonly http: HttpClient) {
    console.log(`[UserService] Instance ID: ${this.instanceId}`);
  }

  getUsers(): Observable<User[]> {
    if (!this.usersRequest) {
      this.loading.set(true);
      this.usersRequest = this.http.get<User[]>(this.apiUrl).pipe(
        tap(() => this.error.set(null)),
        catchError((error: unknown) => {
          this.error.set(this.getErrorMessage(error));
          return of([]);
        }),
        finalize(() => this.loading.set(false)),
        shareReplay(1),
      );
    }

    return this.usersRequest;
  }

  getUserById(id: number): Observable<User | undefined> {
    return this.getUsers().pipe(
      map((users) => users.find((user) => user.id === id)),
    );
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error
      ? `Impossible de charger les utilisateurs : ${error.message}`
      : 'Impossible de charger les utilisateurs.';
  }
}
