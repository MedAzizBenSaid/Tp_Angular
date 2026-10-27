import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HighlightDirective } from './highlight.directive';

@Component({
  standalone: true,
  imports: [HighlightDirective],
  template: `
    <div appHighlight style="background-color: rgb(255, 255, 255)"></div>
    <div [appHighlight]="'#e0f2fe'"></div>
  `,
})
class HighlightDirectiveHost {}

describe('HighlightDirective', () => {
  let fixture: ComponentFixture<HighlightDirectiveHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HighlightDirectiveHost],
    }).compileComponents();

    fixture = TestBed.createComponent(HighlightDirectiveHost);
    fixture.detectChanges();
  });

  it('uses the default color for a bare appHighlight attribute and restores the original background', () => {
    const element = fixture.nativeElement.querySelectorAll('div')[0] as HTMLElement;

    element.dispatchEvent(new MouseEvent('mouseenter'));
    expect(element.style.backgroundColor).toBe('rgb(254, 249, 195)');

    element.dispatchEvent(new MouseEvent('mouseleave'));
    expect(element.style.backgroundColor).toBe('rgb(255, 255, 255)');
  });

  it('uses a supplied hover color', () => {
    const element = fixture.nativeElement.querySelectorAll('div')[1] as HTMLElement;

    element.dispatchEvent(new MouseEvent('mouseenter'));

    expect(element.style.backgroundColor).toBe('rgb(224, 242, 254)');
  });
});
