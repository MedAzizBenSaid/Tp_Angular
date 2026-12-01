import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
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
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { TaskForm } from '../../../tasks/components/task-form/task-form';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { FavoritesService } from '../../../../core/services/favorites.service';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [
    TaskList,
    TaskForm,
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
  readonly showTaskForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  taskSaveAck = input<{ projectId: number; revision: number } | null>(null);
  saving = input(false);

  constructor() {
    effect(() => {
      const acknowledgement = this.taskSaveAck();
      if (acknowledgement?.projectId === this.project().id) {
        this.editingTask.set(null);
      }
    });
  }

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
  projectEdit = output<Project>();
  taskSaved = output<{ projectId: number; task: Task }>();
  projectStatusChange = output<{ projectId: number; taskId: number; status: TaskStatus }>();

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  addTask(): void {
    this.editingTask.set(null);
    this.showTaskForm.set(true);
  }

  editTask(task: Task): void {
    this.editingTask.set(task);
    this.showTaskForm.set(true);
  }

  onTaskSaved(task: Task): void {
    this.taskSaved.emit({ projectId: this.project().id, task });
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
