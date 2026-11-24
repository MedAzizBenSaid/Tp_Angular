import { Component, inject, signal } from '@angular/core';

import { ProjectList } from './features/projects/components/project-list/project-list';
import { UserList } from './features/users/components/user-list/user-list';
import { ViewToggle, ViewMode } from './shared/components/view-toggle/view-toggle';
import { FavoritesService } from './core/services/favorites.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProjectList, UserList, ViewToggle],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  activeView = signal<ViewMode>('task');
  darkMode = signal(false);
  readonly favorites = inject(FavoritesService);

  toggleTheme(): void {
    this.darkMode.update((enabled) => !enabled);
  }
}
