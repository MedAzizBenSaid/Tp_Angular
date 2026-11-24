import { Directive, HostBinding, Input } from '@angular/core';

@Directive({
  selector: '[appOverdue], [appoverdue]',
  standalone: true,
})
export class OverdueDirective {
  @Input() dueDate?: string;

  @Input('duedate')
  set dueDateAlias(value: string | undefined) {
    this.dueDate = value;
  }

  @Input() done = false;

  @HostBinding('class.border-red-500')
  get hasOverdueBorder(): boolean {
    return this.isOverdue;
  }

  @HostBinding('class.bg-red-50')
  get hasOverdueBackground(): boolean {
    return this.isOverdue;
  }

  private get isOverdue(): boolean {
    if (this.done || !this.dueDate) {
      return false;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.dueDate);
    if (!match) {
      return false;
    }

    const [, year, month, day] = match;
    const deadline = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day)),
    );
    if (
      deadline.getUTCFullYear() !== Number(year) ||
      deadline.getUTCMonth() !== Number(month) - 1 ||
      deadline.getUTCDate() !== Number(day)
    ) {
      return false;
    }

    const today = new Date();
    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    return deadline.getTime() < todayUtc;
  }
}
