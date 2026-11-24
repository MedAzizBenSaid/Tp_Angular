import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlight], [apphighlight]',
  standalone: true,
})
export class HighlightDirective {
  private hoverColor = '#fef9c3';

  private originalBackgroundColor = '';

  @Input()
  set appHighlight(color: string | null | undefined) {
    this.hoverColor = color?.trim() || '#fef9c3';
  }

  @Input('apphighlight')
  set appHighlightAlias(color: string | null | undefined) {
    this.appHighlight = color;
  }

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const element = this.elementRef.nativeElement;
    this.originalBackgroundColor = element.style.backgroundColor;
    this.renderer.setStyle(element, 'background-color', this.hoverColor);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    const element = this.elementRef.nativeElement;
    if (this.originalBackgroundColor) {
      this.renderer.setStyle(
        element,
        'background-color',
        this.originalBackgroundColor,
      );
    } else {
      this.renderer.removeStyle(element, 'background-color');
    }
  }
}
