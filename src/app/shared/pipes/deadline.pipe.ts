import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'deadline',
  standalone: true,
})
export class DeadlinePipe implements PipeTransform {
  transform(value: string | null | undefined, done = false): string {
    if (!value) {
      return 'Pas d’échéance';
    }

    if (done) {
      return 'Terminée';
    }

    const dueDate = this.parseDate(value);
    if (!dueDate) {
      return 'Date invalide';
    }

    const today = new Date();
    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const daysUntilDeadline = Math.round(
      (dueDate.getTime() - todayUtc) / 86_400_000,
    );

    if (daysUntilDeadline === 0) {
      return 'Aujourd’hui';
    }
    if (daysUntilDeadline === 1) {
      return 'Demain';
    }
    if (daysUntilDeadline > 1) {
      return `Dans ${daysUntilDeadline} jours`;
    }

    const overdueDays = Math.abs(daysUntilDeadline);
    return `En retard de ${overdueDays} jour${overdueDays === 1 ? '' : 's'}`;
  }

  private parseDate(value: string): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
      return null;
    }

    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

    if (
      date.getUTCFullYear() !== Number(year) ||
      date.getUTCMonth() !== Number(month) - 1 ||
      date.getUTCDate() !== Number(day)
    ) {
      return null;
    }

    return date;
  }
}
