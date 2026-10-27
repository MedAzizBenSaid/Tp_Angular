import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectCard } from './project-card';
import { Project } from '../../models/project.model';

describe('ProjectCard', () => {
  let component: ProjectCard;
  let fixture: ComponentFixture<ProjectCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function render(project: Project): string {
    fixture.componentRef.setInput('project', project);
    fixture.detectChanges();
    return fixture.nativeElement.textContent.replace(/\s+/g, ' ').trim();
  }

  function makeProject(statuses: string[]): Project {
    return {
      id: 1,
      name: 'Test project',
      description: 'Project description',
      status: 'En cours',
      startDate: '2026-01-01',
      budget: 1000,
      tasks: statuses.map((status, id) => ({
        id,
        title: `Task ${id}`,
        priority: 'Moyenne',
        status: status as 'En attente' | 'En cours' | 'Terminé',
      })),
    };
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the correct progress message for every project state', () => {
    expect(render(makeProject([]))).toContain('Aucune tâche pour le moment');
    expect(render(makeProject(['Terminé']))).toContain('Projet terminé');
    expect(render(makeProject(['Terminé', 'En attente']))).toContain('En progression');
    expect(render(makeProject(['En attente']))).toContain('Pas encore démarré');
  });
});
