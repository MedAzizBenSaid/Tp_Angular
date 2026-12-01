import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function notWhitespaceValidator(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim().length > 0 ? null : { whitespace: true };
}

export function notPastDateValidator(control: AbstractControl<string>): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const today = new Date();
  const minimumDate = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  return control.value >= minimumDate ? null : { pastDate: true };
}

export const completedTaskDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const status = control.get('status')?.value;
  const dueDate = control.get('dueDate')?.value;
  return status === 'Terminé' && !dueDate ? { completedRequiresDueDate: true } : null;
};
