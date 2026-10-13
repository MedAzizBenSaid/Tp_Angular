
import { Component, computed, input } from '@angular/core';

import { User } from '../../../projects/models/user.model';
import { Project } from '../../../projects/models/project.model';
import { UserProjectGroup } from '../user-project-group/user-project-group';

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [UserProjectGroup],
  templateUrl: './user-card.html'
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();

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
