import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { USERS } from '../../features/projects/data/users.data';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should load users over HTTP and update its loading signal', () => {
    let receivedUsers = 0;
    service.getUsers().subscribe((users) => {
      receivedUsers = users.length;
    });

    expect(service.loading()).toBe(true);
    httpTestingController
      .expectOne('http://localhost:3000/users')
      .flush(USERS);

    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
    expect(receivedUsers).toBe(USERS.length);
  });

  it('should expose HTTP errors through its error signal', () => {
    service.getUsers().subscribe();
    httpTestingController
      .expectOne('http://localhost:3000/users')
      .flush('Unavailable', { status: 500, statusText: 'Server Error' });

    expect(service.loading()).toBe(false);
    expect(service.error()).toContain('Impossible de charger les utilisateurs');
  });
});
