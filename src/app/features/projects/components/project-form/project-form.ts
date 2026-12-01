import { Component, OnChanges, SimpleChanges, ViewChild, input, output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { Project, ProjectStatus } from '../../models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-form.html',
})
export class ProjectForm implements OnChanges {
  project = input<Project | null>(null);
  savedRevision = input(0);
  saving = input(false);
  projectSaved = output<Project>();
  cancelled = output<void>();

  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];
  model: Project = this.emptyProject();
  @ViewChild('projectForm') private projectForm?: NgForm;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['savedRevision'] && !changes['savedRevision'].firstChange) {
      this.projectForm?.resetForm();
      this.model = this.emptyProject();
      return;
    }

    if (changes['project']) {
      this.model = this.project()
        ? { ...this.project()!, tasks: [...this.project()!.tasks] }
        : this.emptyProject();
    }
  }

  get isEditing(): boolean {
    return this.project() !== null;
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const savedProject = { ...this.model, tasks: [...this.model.tasks] };
    console.log('Projet soumis :', savedProject);
    this.projectSaved.emit(savedProject);
  }

  cancel(): void {
    this.cancelled.emit();
  }

  private emptyProject(): Project {
    return {
      id: 0,
      name: '',
      description: '',
      status: '' as ProjectStatus,
      startDate: '',
      budget: 0,
      tasks: [],
    };
  }
}
