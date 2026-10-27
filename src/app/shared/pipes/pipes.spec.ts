import { DeadlinePipe } from './deadline.pipe';
import { InitialsPipe } from './initials.pipe';
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns an empty string for a missing value', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('truncates long text and trims trailing whitespace', () => {
    expect(pipe.transform('A description that is too long', 12)).toBe(
      'A descriptio...',
    );
  });

  it('keeps short text unchanged', () => {
    expect(pipe.transform('Short description', 40)).toBe('Short description');
  });
});

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();

  it('returns initials from the first two words', () => {
    expect(pipe.transform('Amira Ben Salah')).toBe('AB');
  });

  it('supports one-word and missing names', () => {
    expect(pipe.transform('karim')).toBe('K');
    expect(pipe.transform(undefined)).toBe('?');
  });
});

describe('DeadlinePipe', () => {
  const pipe = new DeadlinePipe();

  function dateAtOffset(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  it('handles missing and today dates', () => {
    expect(pipe.transform(undefined)).toBe('Pas d’échéance');
    expect(pipe.transform(dateAtOffset(0))).toBe('Aujourd’hui');
  });

  it('does not label a completed task as overdue', () => {
    expect(pipe.transform(dateAtOffset(-3), true)).toBe('Terminée');
  });

  it('describes future and overdue dates', () => {
    expect(pipe.transform(dateAtOffset(1))).toBe('Demain');
    expect(pipe.transform(dateAtOffset(3))).toBe('Dans 3 jours');
    expect(pipe.transform(dateAtOffset(-1))).toBe('En retard de 1 jour');
    expect(pipe.transform(dateAtOffset(-4))).toBe('En retard de 4 jours');
  });
});
