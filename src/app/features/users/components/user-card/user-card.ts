
import { Component, computed, input, output } from '@angular/core';
import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';

import { User, UserRole } from '../../../projects/models/user.model';
import { Project } from '../../../projects/models/project.model';
import { TaskStatus } from '../../../projects/models/task.model';
import { UserProjectGroup } from '../user-project-group/user-project-group';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [
    UserProjectGroup,
    HighlightDirective,
    TitleCasePipe,
    NgClass,
    NgStyle,
    LowerCasePipe,
    InitialsPipe,
  ],
  templateUrl: './user-card.html'
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();
  taskStatusChange = output<{ projectId: number; taskId: number; status: TaskStatus }>();

  roleColors: Record<UserRole, string> = {
    'Développeur': '#2563eb',
    'Designer': '#9333ea',
    'Chef de projet': '#4f46e5',
    'Testeur': '#0d9488',
  };

  assignedTasks = computed(() =>
    this.projects().flatMap(project =>
      project.tasks
        .filter(task => task.assigneeId === this.user().id)
        .map(task => ({
          ...task,
          projectId: project.id,
          projectName: project.name
        }))
    )
  );

  todoCount = computed(() =>
    this.assignedTasks().filter(task => task.status === 'En attente').length
  );

  inProgressCount = computed(() =>
    this.assignedTasks().filter(task => task.status === 'En cours').length
  );

  completedCount = computed(() =>
    this.assignedTasks().filter(task => task.status === 'Terminé').length
  );

  groupedTasks = computed(() =>
    this.projects()
      .map(project => ({
        project,
        tasks: project.tasks.filter(
          task => task.assigneeId === this.user().id
        )
      }))
      .filter(group => group.tasks.length > 0)
  );
}
