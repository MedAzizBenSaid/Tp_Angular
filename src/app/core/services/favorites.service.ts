import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoriteIds = signal<ReadonlySet<number>>(new Set());
  readonly count = computed(() => this.favoriteIds().size);

  isFavorite(projectId: number): boolean {
    return this.favoriteIds().has(projectId);
  }

  toggle(projectId: number): void {
    this.favoriteIds.update((ids) => {
      const next = new Set(ids);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  }
}
