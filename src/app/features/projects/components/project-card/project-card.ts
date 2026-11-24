import { Component, computed, inject, input, output } from '@angular/core';
import {
  CurrencyPipe,
  DecimalPipe,
  DatePipe,
  KeyValuePipe,
  PercentPipe,
  SlicePipe,
  UpperCasePipe,
  NgStyle,
} from '@angular/common';
import { Project } from '../../models/project.model';
import { TaskPriority, TaskStatus } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { FavoritesService } from '../../../../core/services/favorites.service';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [
    TaskList,
    HighlightDirective,
    UpperCasePipe,
    DatePipe,
    CurrencyPipe,
    NgStyle,
    PercentPipe,
    DecimalPipe,
    SlicePipe,
    KeyValuePipe,
  ],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCard {
  project = input.required<Project>();
  readonly favorites = inject(FavoritesService);

  completedTasksCount = computed(() =>
    this.project().tasks.filter((task) => task.status === 'Terminé').length,
  );

  completionRate = computed(() => {
    const tasks = this.project().tasks;
    return tasks.length === 0
      ? 0
      : this.completedTasksCount() / tasks.length;
  });

  averageTaskCost = computed(() => {
    const project = this.project();
    return project.tasks.length === 0 ? 0 : project.budget / project.tasks.length;
  });

  taskPriorityCounts = computed<Record<TaskPriority, number>>(() => {
    const counts: Record<TaskPriority, number> = {
      Basse: 0,
      Haute: 0,
      Moyenne: 0,
    };

    for (const task of this.project().tasks) {
      counts[task.priority]++;
    }

    return counts;
  });

  projectSelected = output<Project>();
  projectStatusChange = output<{ projectId: number; taskId: number; status: TaskStatus }>();

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  onTaskStatusChange(event: { projectId?: number; taskId: number; status: TaskStatus }): void {
    this.projectStatusChange.emit({
      projectId: event.projectId ?? this.project().id,
      taskId: event.taskId,
      status: event.status,
    });
  }

  barColor = computed(() => {
    const percentage = this.completionRate() * 100;

    if (percentage < 34) return '#ef4444';
    if (percentage <= 66) return '#f59e0b';
    return '#22c55e';
  });
}
