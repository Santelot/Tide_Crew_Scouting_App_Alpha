import { Component, Input, ElementRef, Renderer2, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export type VuiBoxVariant = 'contained' | 'gradient';
export type VuiBoxBorderRadius = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'section';
export type VuiBoxShadow = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'inset';

@Component({
  selector: 'vui-box',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-box.component.html',
  styleUrls: ['./vui-box.component.css']
})
export class VuiBoxComponent implements AfterViewInit {
  // Layout Props
  @Input() display?: string;
  @Input() flexDirection?: string;
  @Input() justifyContent?: string;
  @Input() alignItems?: string;
  @Input() gap?: string;
  @Input() flexWrap?: string;
  @Input() width?: string;
  @Input() height?: string;
  @Input() minHeight?: string;
  @Input() maxWidth?: string;
  @Input() position?: string;
  @Input() textAlign?: string;

  // Spacing Props
  @Input() p?: string | number;  // padding
  @Input() pt?: string | number; // padding-top
  @Input() pr?: string | number; // padding-right
  @Input() pb?: string | number; // padding-bottom
  @Input() pl?: string | number; // padding-left
  @Input() px?: string | number; // padding-left & padding-right
  @Input() py?: string | number; // padding-top & padding-bottom
  @Input() m?: string | number;  // margin
  @Input() mt?: string | number; // margin-top
  @Input() mr?: string | number; // margin-right
  @Input() mb?: string | number; // margin-bottom
  @Input() ml?: string | number; // margin-left
  @Input() mx?: string | number; // margin-left & margin-right
  @Input() my?: string | number; // margin-top & margin-bottom

  // Vision UI Specific Props
  @Input() variant: VuiBoxVariant = 'contained';
  @Input() bgColor: string = 'transparent';
  @Input() color?: string;
  @Input() opacity: number = 1;
  @Input() borderRadius: VuiBoxBorderRadius = 'none';
  @Input() shadow: VuiBoxShadow = 'none';

  // Additional Props
  @Input() component?: string = 'div';
  @Input() lineHeight?: string | number;
  @Input() customClass?: string;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngAfterViewInit(): void {
    this.applyStyles();
  }

  private applyStyles(): void {
    const styles = this.getComputedStyles();
    
    Object.keys(styles).forEach(key => {
      if (styles[key] !== undefined && styles[key] !== null) {
        this.renderer.setStyle(this.el.nativeElement.firstChild, key, styles[key]);
      }
    });
  }

  private getComputedStyles(): { [key: string]: string | undefined } {
    const styles: { [key: string]: string | undefined } = {};

    // Layout styles
    if (this.display) styles['display'] = this.display;
    if (this.flexDirection) styles['flex-direction'] = this.flexDirection;
    if (this.justifyContent) styles['justify-content'] = this.justifyContent;
    if (this.alignItems) styles['align-items'] = this.alignItems;
    if (this.gap) styles['gap'] = this.convertToRem(this.gap);
    if (this.flexWrap) styles['flex-wrap'] = this.flexWrap;
    if (this.width) styles['width'] = this.convertToRem(this.width);
    if (this.height) styles['height'] = this.convertToRem(this.height);
    if (this.minHeight) styles['min-height'] = this.convertToRem(this.minHeight);
    if (this.maxWidth) styles['max-width'] = this.convertToRem(this.maxWidth);
    if (this.position) styles['position'] = this.position;
    if (this.textAlign) styles['text-align'] = this.textAlign;

    // Spacing styles
    if (this.p !== undefined) styles['padding'] = this.convertToRem(this.p);
    if (this.pt !== undefined) styles['padding-top'] = this.convertToRem(this.pt);
    if (this.pr !== undefined) styles['padding-right'] = this.convertToRem(this.pr);
    if (this.pb !== undefined) styles['padding-bottom'] = this.convertToRem(this.pb);
    if (this.pl !== undefined) styles['padding-left'] = this.convertToRem(this.pl);
    if (this.px !== undefined) {
      styles['padding-left'] = this.convertToRem(this.px);
      styles['padding-right'] = this.convertToRem(this.px);
    }
    if (this.py !== undefined) {
      styles['padding-top'] = this.convertToRem(this.py);
      styles['padding-bottom'] = this.convertToRem(this.py);
    }

    if (this.m !== undefined) styles['margin'] = this.convertToRem(this.m);
    if (this.mt !== undefined) styles['margin-top'] = this.convertToRem(this.mt);
    if (this.mr !== undefined) styles['margin-right'] = this.convertToRem(this.mr);
    if (this.mb !== undefined) styles['margin-bottom'] = this.convertToRem(this.mb);
    if (this.ml !== undefined) styles['margin-left'] = this.convertToRem(this.ml);
    if (this.mx !== undefined) {
      styles['margin-left'] = this.convertToRem(this.mx);
      styles['margin-right'] = this.convertToRem(this.mx);
    }
    if (this.my !== undefined) {
      styles['margin-top'] = this.convertToRem(this.my);
      styles['margin-bottom'] = this.convertToRem(this.my);
    }

    // Additional styles
    if (this.color) styles['color'] = this.color;
    if (this.opacity !== 1) styles['opacity'] = this.opacity.toString();
    if (this.lineHeight) styles['line-height'] = typeof this.lineHeight === 'number' ? this.lineHeight.toString() : this.lineHeight;

    return styles;
  }

  private convertToRem(value: string | number): string {
    if (typeof value === 'number') {
      return `${value}rem`;
    }
    // If it's already a string with units, return as is
    if (value.includes('px') || value.includes('rem') || value.includes('%') || value.includes('em')) {
      return value;
    }
    // Otherwise, assume it's a rem value
    return `${value}rem`;
  }

  getBoxClasses(): string {
    const classes = [
      'vui-box',
      `vui-box-variant-${this.variant}`,
      `vui-box-bg-${this.bgColor}`,
      `vui-box-radius-${this.borderRadius}`,
      `vui-box-shadow-${this.shadow}`
    ];

    if (this.customClass) {
      classes.push(this.customClass);
    }

    return classes.join(' ');
  }
}