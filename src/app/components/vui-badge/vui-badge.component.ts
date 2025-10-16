import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type VuiBadgeColor = 
  | 'primary' 
  | 'secondary' 
  | 'info' 
  | 'text'
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'light' 
  | 'dark';

export type VuiBadgeVariant = 'gradient' | 'contained' | 'basic';
export type VuiBadgeSize = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'vui-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-badge.component.html',
  styleUrls: ['./vui-badge.component.css']
})
export class VuiBadgeComponent {
  @Input() color: VuiBadgeColor = 'info';
  @Input() variant: VuiBadgeVariant = 'gradient';
  @Input() size: VuiBadgeSize = 'sm';
  @Input() circular: boolean = false;
  @Input() indicator: boolean = false;
  @Input() border: boolean = false;
  @Input() container: boolean = false;
  @Input() badgeContent?: string | number;
  @Input() customClass?: string;

  getBadgeClasses(): string {
    const classes = [
      'vui-badge',
      `vui-badge-${this.variant}`,
      `vui-badge-${this.color}`,
      `vui-badge-size-${this.size}`
    ];

    if (this.circular) {
      classes.push('vui-badge-circular');
    }

    if (this.indicator) {
      classes.push('vui-badge-indicator');
    }

    if (this.border) {
      classes.push('vui-badge-border');
    }

    if (this.container) {
      classes.push('vui-badge-container');
    }

    if (this.customClass) {
      classes.push(this.customClass);
    }

    return classes.join(' ');
  }
}