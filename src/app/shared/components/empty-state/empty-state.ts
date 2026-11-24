import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="rounded-lg bg-gray-50 p-6 text-center">
      <p class="font-medium text-gray-700">{{ title() }}</p>
      @if (description()) {
        <p class="mt-1 text-sm text-gray-500">{{ description() }}</p>
      }
    </div>
  `,
})
export class EmptyState {
  title = input.required<string>();
  description = input('');
}
