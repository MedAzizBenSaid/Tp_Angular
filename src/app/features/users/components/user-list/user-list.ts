
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';

import { User } from '../../../projects/models/user.model';
import { UserService } from '../../../../core/services/user.service';
import { Project } from '../../../projects/models/project.model';
import { ProjectService } from '../../../../core/services/project';
import { TaskStatus } from '../../../projects/models/task.model';
import { UserCard } from '../user-card/user-card';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [FormsModule, UserCard, EmptyState],
  templateUrl: './user-list.html'
})
export class UserList implements OnInit {
  users: User[] = [];
  projects: Project[] = [];
  searchTerm = '';
  private readonly destroyRef = inject(DestroyRef);
  readonly projectServiceId: string;
  readonly userServiceId: string;

  constructor(
    readonly userService: UserService,
    readonly projectService: ProjectService
  ) {
    this.projectServiceId = projectService.instanceId;
    this.userServiceId = userService.instanceId;
  }

  ngOnInit(): void {
    this.userService
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.users = users;
      });

    this.projectService
      .getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((projects) => {
        this.projects = projects;
      });
  }

  get filteredUsers(): User[] {
    const search = this.searchTerm.toLowerCase().trim();

    return this.users.filter(user =>
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.role.toLowerCase().includes(search)
    );
  }

  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    try {
      this.projectService.updateTaskStatus(event.projectId, event.taskId, event.status).subscribe({
        error: (error: unknown) => {
          this.projectService.error.set(
            error instanceof Error ? error.message : 'Impossible de modifier le statut de la tâche.',
          );
        },
      });
    } catch (error) {
      this.projectService.error.set(
        error instanceof Error ? error.message : 'Impossible de modifier le statut de la tâche.',
      );
    }
  }
}
