
import { Component, computed, inject, input, output, signal } from '@angular/core';

import { UserService } from '../../../../core/services/user.service';
import { User } from '../../models/user.model';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskItem } from '../task-item/task-item';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItem],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  tasks = input.required<Task[]>();
  showAssignee = input(true);
  projectId = input<number | null>(null);

  taskStatusChange = output<{ projectId?: number; taskId: number; status: TaskStatus }>();
  taskEdit = output<Task>();

  private readonly userService = inject(UserService);
  users = signal<User[]>([]);

  assigneeNames = computed(() => {
    const map = new Map<number, string>();

    for (const user of this.users()) {
      map.set(user.id, user.name);
    }

    return map;
  });

  constructor() {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });
  }

  getAssigneeName(task: Task): string {
    if (task.assigneeId == null) {
      return 'Aucun utilisateur';
    }

    return this.assigneeNames().get(task.assigneeId) ?? 'Utilisateur inconnu';
  }

  onTaskStatusChange(status: TaskStatus, taskId: number): void {
    this.taskStatusChange.emit({
      projectId: this.projectId() ?? undefined,
      taskId,
      status,
    });
  }
}
