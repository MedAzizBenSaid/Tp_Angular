import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { PROJECTS } from '../../features/projects/data/projects.data';
import { ProjectService } from './project';

describe('ProjectService', () => {
  let service: ProjectService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectService);
    httpTestingController = TestBed.inject(HttpTestingController);
    service.setProjects(PROJECTS);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the same root instance for every injection', () => {
    expect(TestBed.inject(ProjectService)).toBe(service);
  });

  it('should publish project removals to all subscribers', () => {
    const publishedProjects: number[][] = [];
    const subscription = service.getProjects().subscribe((projects) => {
      publishedProjects.push(projects.map((project) => project.id));
    });
    httpTestingController.expectOne('http://localhost:3000/projects').flush(PROJECTS);

    service.removeProject(PROJECTS[0].id);

    expect(publishedProjects).toHaveLength(3);
    expect(publishedProjects[2]).not.toContain(PROJECTS[0].id);
    expect(publishedProjects[2]).toHaveLength(PROJECTS.length - 1);
    subscription.unsubscribe();
  });

  it('should load projects over HTTP and update its loading signal', () => {
    const received: number[][] = [];
    service.getProjects().subscribe((projects) => {
      received.push(projects.map((project) => project.id));
    });

    expect(service.loading()).toBe(true);
    const request = httpTestingController.expectOne('http://localhost:3000/projects');
    request.flush(PROJECTS);

    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
    expect(received.at(-1)).toEqual(PROJECTS.map((project) => project.id));
  });
});
