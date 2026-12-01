import { Component, OnChanges, SimpleChanges, inject, input, output } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';

import { UserService } from '../../../../core/services/user.service';
import { Task, TaskPriority, TaskStatus } from '../../../projects/models/task.model';
import { User } from '../../../projects/models/user.model';
import { completedTaskDateValidator, notPastDateValidator, notWhitespaceValidator } from '../../validators/task-validators';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
})
export class TaskForm implements OnChanges {
  projectId = input.required<number>();
  task = input<Task | null>(null);
  savedRevision = input(0);
  saving = input(false);
  taskSaved = output<Task>();
  cancelled = output<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly userService = inject(UserService);
  users: User[] = [];

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];
  private readonly dueDateValidator: ValidatorFn = (control) => {
    const existingDueDate = this.task()?.dueDate;
    if (existingDueDate && control.value === existingDueDate) {
      return null;
    }
    return notPastDateValidator(control as AbstractControl<string>);
  };

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), notWhitespaceValidator]],
    description: ['', [Validators.maxLength(200)]],
    priority: ['Moyenne' as TaskPriority, Validators.required],
    status: ['En attente' as TaskStatus, Validators.required],
    dueDate: ['', [Validators.required, this.dueDateValidator]],
    assigneeId: [null as number | null],
  }, { validators: completedTaskDateValidator });

  constructor() {
    this.userService.getUsers().subscribe((users) => (this.users = users));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['savedRevision'] && !changes['savedRevision'].firstChange) {
      this.form.reset({ title: '', description: '', priority: 'Moyenne', status: 'En attente', dueDate: '', assigneeId: null });
      return;
    }

    if (!changes['task']) {
      return;
    }
    const task = this.task();
    this.form.reset({
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null,
    });
    if (task) {
      this.form.patchValue({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ?? '',
        assigneeId: task.assigneeId ?? null,
      });
    }
  }

  get isEditing(): boolean {
    return this.task() !== null;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const savedTask: Task = {
      id: this.task()?.id ?? 0,
      title: value.title.trim(),
      description: value.description.trim() || undefined,
      priority: value.priority,
      status: value.status,
      dueDate: value.dueDate,
      assigneeId: value.assigneeId ?? undefined,
    };
    console.log('Tâche soumise :', savedTask);
    this.taskSaved.emit(savedTask);
  }
}
