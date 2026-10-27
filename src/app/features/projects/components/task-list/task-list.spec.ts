import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskList } from './task-list';
import { Task } from '../../models/task.model';
import { PROJECTS } from '../../data/projects.data';
import { vi } from 'vitest';

describe('TaskList', () => {
  let component: TaskList;
  let fixture: ComponentFixture<TaskList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskList],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function render(tasks: Task[]): string {
    fixture.componentRef.setInput('tasks', tasks);
    fixture.detectChanges();
    return fixture.nativeElement.textContent.replace(/\s+/g, ' ').trim();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a due date and its deadline result using the aliased date', () => {
    const content = render([
      {
        id: 1,
        title: 'Task with deadline',
        priority: 'Haute',
        status: 'En attente',
        dueDate: '2099-01-02',
      },
    ]);

    expect(content).toContain('02/01/2099');
    expect(content).toMatch(/Dans \d+ jours/);
  });

  it('shows the missing-deadline label and only existing descriptions', () => {
    const content = render([
      {
        id: 1,
        title: 'Task without description',
        priority: 'Moyenne',
        status: 'En attente',
      },
      {
        id: 2,
        title: 'Task with description',
        priority: 'Basse',
        status: 'En attente',
        description: 'Details are available',
      },
    ]);

    expect(content).toContain('Aucune échéance');
    expect(content).toContain('Description : Details are available');
    expect(content).not.toContain('Description :');
  });

  it('shows the matching priority symbol and label', () => {
    const content = render([
      { id: 1, title: 'High', priority: 'Haute', status: 'En attente' },
      { id: 2, title: 'Medium', priority: 'Moyenne', status: 'En attente' },
      { id: 3, title: 'Low', priority: 'Basse', status: 'En attente' },
    ]);

    expect(content).toContain('▲ Haute');
    expect(content).toContain('● Moyenne');
    expect(content).toContain('▼ Basse');
  });

  it('does not truncate the short description of task 5', () => {
    const task5 = PROJECTS.flatMap((project) => project.tasks).find(
      (task) => task.id === 5,
    );

    expect(task5).toBeDefined();
    const content = render([task5!]);
    expect(content).toContain(
      'Description : Tester l’affichage mobile et tablette.',
    );
    expect(content).not.toContain('...');
  });

  it('applies visible status classes and avoids an overdue label for completed tasks', () => {
    render([
      {
        id: 1,
        title: 'Completed task',
        priority: 'Haute',
        status: 'Terminé',
        dueDate: '2020-01-01',
      },
      {
        id: 2,
        title: 'Pending task',
        priority: 'Moyenne',
        status: 'En attente',
        dueDate: '2099-01-01',
      },
    ]);

    const completedRow = fixture.nativeElement.querySelector(
      'h4',
    )?.parentElement as HTMLElement;
    const pendingRow = fixture.nativeElement.querySelectorAll(
      'h4',
    )[1].parentElement as HTMLElement;

    expect(completedRow.classList.contains('task-completed')).toBe(true);
    expect(pendingRow.classList.contains('task-pending')).toBe(true);
    expect(completedRow.textContent).toContain('Terminée');
    expect(completedRow.textContent).not.toContain('En retard');
  });

  it('marks only overdue unfinished tasks in the sample projects', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 9, 20));

    try {
      const tasks = PROJECTS.flatMap((project) => project.tasks);
      fixture.componentRef.setInput('tasks', tasks);
      fixture.detectChanges();

      const rows = Array.from(
        fixture.nativeElement.querySelectorAll(
          'div.font-semibold.rounded-md',
        ) as NodeListOf<HTMLElement>,
      );
      const overdueTitles = rows
        .filter(
          (row) =>
            row.classList.contains('border-red-500') &&
            row.classList.contains('bg-red-50'),
        )
        .map((row) => row.querySelector('h4')?.textContent?.trim());

      expect(overdueTitles).toEqual([
        'Formulaire de contact',
        'Écran de profil',
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows and removes the full-description tooltip on hover', () => {
    render([
      {
        id: 1,
        title: 'Task with description',
        priority: 'Haute',
        status: 'En attente',
        description: 'The full description is longer than the preview.',
      },
    ]);

    const description = fixture.nativeElement.querySelector(
      '[appTooltip]',
    ) as HTMLElement;
    description.dispatchEvent(new MouseEvent('mouseenter'));

    expect(description.textContent).toContain(
      'The full description is longer than the preview.',
    );

    description.dispatchEvent(new MouseEvent('mouseleave'));

    expect(description.textContent).not.toContain(
      'The full description is longer than the preview.',
    );
  });
});
