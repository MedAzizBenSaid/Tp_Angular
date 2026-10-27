import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserCard } from './user-card';
import { User } from '../../../projects/models/user.model';

describe('UserCard', () => {
  let component: UserCard;
  let fixture: ComponentFixture<UserCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserCard],
    }).compileComponents();

    fixture = TestBed.createComponent(UserCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function render(user: User): HTMLElement {
    fixture.componentRef.setInput('user', user);
    fixture.componentRef.setInput('projects', []);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows inactive users with a gray badge', () => {
    const element = render({
      id: 5,
      name: 'Ben Said Mohamed Aziz',
      email: 'ben@example.com',
      role: 'Chef de projet',
      active: false,
    });
    const badge = element.querySelector('span.rounded-full.px-3') as HTMLElement;

    expect(badge.textContent?.trim()).toBe('Inactif');
    expect(badge.classList.contains('bg-gray-100')).toBe(true);
    expect(badge.classList.contains('text-gray-700')).toBe(true);
  });

  it('shows active users with a green badge', () => {
    const element = render({
      id: 1,
      name: 'Amira Ben Salah',
      email: 'amira@example.com',
      role: 'Développeur',
      active: true,
    });
    const badge = element.querySelector('span.rounded-full.px-3') as HTMLElement;

    expect(badge.textContent?.trim()).toBe('Actif');
    expect(badge.classList.contains('bg-green-100')).toBe(true);
    expect(badge.classList.contains('text-green-700')).toBe(true);
  });
});
