import { Component, computed, input, output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';

import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';
import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { Task, TaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [
    DatePipe,
    NgClass,
    DeadlinePipe,
    TruncatePipe,
    HighlightDirective,
    OverdueDirective,
    TooltipDirective,
  ],
  templateUrl: './task-item.html',
})
export class TaskItem {
  task = input.required<Task>();
  showAssignee = input(true);
  assigneeName = input<string | null>(null);

  taskStatusChange = output<TaskStatus>();
  editTask = output<Task>();

  statusClass = computed(() => {
    switch (this.task().status) {
      case 'En attente':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      case 'En cours':
        return 'border-blue-200 bg-blue-50 text-blue-800';
      case 'Terminé':
        return 'border-emerald-200 bg-emerald-50 text-emerald-800';
      default:
        return '';
    }
  });

  nextStatus(): TaskStatus {
    switch (this.task().status) {
      case 'En attente':
        return 'En cours';
      case 'En cours':
        return 'Terminé';
      default:
        return 'En attente';
    }
  }

  nextStatusLabel(): string {
    const status = this.task().status;

    if (status === 'En attente') {
      return 'Démarrer';
    }

    if (status === 'En cours') {
      return 'Terminer';
    }

    return 'Reprendre';
  }

  onStatusChange(): void {
    this.taskStatusChange.emit(this.nextStatus());
  }
}
