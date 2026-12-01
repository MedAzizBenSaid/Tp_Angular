
import { Component, input, output } from '@angular/core';

import { Project } from '../../../projects/models/project.model';
import { Task, TaskStatus } from '../../../projects/models/task.model';
import { TaskList } from '../../../projects/components/task-list/task-list';

@Component({
  selector: 'app-user-project-group',
  standalone: true,
  imports: [TaskList],
  templateUrl: './user-project-group.html'
})
export class UserProjectGroup {
  project = input.required<Project>();
  tasks = input.required<Task[]>();
  taskStatusChange = output<{ projectId: number; taskId: number; status: TaskStatus }>();

  onTaskStatusChange(event: { projectId?: number; taskId: number; status: TaskStatus }): void {
    this.taskStatusChange.emit({
      projectId: event.projectId ?? this.project().id,
      taskId: event.taskId,
      status: event.status,
    });
  }
}
