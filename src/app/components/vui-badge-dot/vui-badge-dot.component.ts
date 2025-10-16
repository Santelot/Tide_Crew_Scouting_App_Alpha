import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type VuiBadgeDotColor = 
  | 'primary' 
  | 'secondary' 
  | 'info' 
  | 'success' 
  | 'white'
  | 'warning' 
  | 'error' 
  | 'light' 
  | 'dark';

export type VuiBadgeDotVariant = 'contained' | 'gradient';
export type VuiBadgeDotSize = 'xs' | 'sm' | 'md' | 'lg';

export interface VuiBadgeDotFont {
  color?: string;
  weight?: 'light' | 'regular' | 'medium' | 'bold';
}

@Component({
  selector: 'vui-badge-dot',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-badge-dot.component.html',
  styleUrls: ['./vui-badge-dot.component.css']
})
export class VuiBadgeDotComponent {
  @Input() color: VuiBadgeDotColor = 'info';
  @Input() variant: VuiBadgeDotVariant = 'contained';
  @Input() size: VuiBadgeDotSize = 'xs';
  @Input() badgeContent: string = '';
  @Input() font: VuiBadgeDotFont = {};
  @Input() customClass?: string;

  getContainerClasses(): string {
    const classes = [
      'vui-badge-dot-container',
      `vui-badge-dot-size-${this.size}`
    ];

    if (this.customClass) {
      classes.push(this.customClass);
    }

    return classes.join(' ');
  }

  getDotClasses(): string {
    const classes = [
      'vui-badge-dot',
      `vui-badge-dot-${this.variant}`,
      `vui-badge-dot-color-${this.color}`,
      `vui-badge-dot-dot-size-${this.size}`
    ];

    return classes.join(' ');
  }

  getTextClasses(): string {
    const classes = ['vui-badge-dot-text'];

    const fontWeight = this.font.weight || 'regular';
    classes.push(`vui-badge-dot-weight-${fontWeight}`);

    return classes.join(' ');
  }

  getTextStyle(): { [key: string]: string } {
    const styles: { [key: string]: string } = {};

    if (this.font.color) {
      styles['color'] = this.font.color;
    }

    return styles;
  }
}