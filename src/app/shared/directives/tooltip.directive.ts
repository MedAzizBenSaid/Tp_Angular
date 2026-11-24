import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appTooltip], [apptooltip]',
  standalone: true,
})
export class TooltipDirective {
  @Input() appTooltip = '';

  @Input('apptooltip')
  set appTooltipAlias(value: string) {
    this.appTooltip = value;
  }

  private tooltipElement: HTMLElement | null = null;

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (!this.appTooltip || this.tooltipElement) {
      return;
    }

    const tooltip = this.renderer.createElement('span') as HTMLElement;
    this.renderer.setProperty(tooltip, 'textContent', this.appTooltip);
    this.renderer.setStyle(tooltip, 'display', 'block');
    this.renderer.setStyle(tooltip, 'margin-top', '0.25rem');
    this.renderer.setStyle(tooltip, 'padding', '0.375rem 0.5rem');
    this.renderer.setStyle(tooltip, 'border-radius', '0.25rem');
    this.renderer.setStyle(tooltip, 'background-color', '#1f2937');
    this.renderer.setStyle(tooltip, 'color', '#ffffff');
    this.renderer.setStyle(tooltip, 'font-size', '0.75rem');

    this.renderer.appendChild(this.elementRef.nativeElement, tooltip);
    this.tooltipElement = tooltip;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.tooltipElement) {
      this.renderer.removeChild(
        this.elementRef.nativeElement,
        this.tooltipElement,
      );
      this.tooltipElement = null;
    }
  }
}
