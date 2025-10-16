import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type VuiButtonVariant = 'text' | 'contained' | 'outlined' | 'gradient';
export type VuiButtonColor = 
  | 'white' 
  | 'primary' 
  | 'secondary' 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'light' 
  | 'dark';
export type VuiButtonSize = 'small' | 'medium' | 'large';

@Component({
  selector: 'vui-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-button.component.html',
  styleUrls: ['./vui-button.component.css']
})
export class VuiButtonComponent {
  @Input() variant: VuiButtonVariant = 'contained';
  @Input() color: VuiButtonColor = 'white';
  @Input() size: VuiButtonSize = 'medium';
  @Input() circular: boolean = false;
  @Input() iconOnly: boolean = false;
  @Input() fullWidth: boolean = false;
  @Input() disabled: boolean = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() customClass?: string;

  @Output() onClick = new EventEmitter<MouseEvent>();

  handleClick(event: MouseEvent): void {
    if (!this.disabled) {
      this.onClick.emit(event);
    }
  }

  getButtonClasses(): string {
    const classes = [
      'vui-button',
      `vui-button-variant-${this.variant}`,
      `vui-button-color-${this.color}`,
      `vui-button-size-${this.size}`
    ];

    if (this.circular) {
      classes.push('vui-button-circular');
    }

    if (this.iconOnly) {
      classes.push('vui-button-icon-only');
    }

    if (this.fullWidth) {
      classes.push('vui-button-full-width');
    }

    if (this.disabled) {
      classes.push('vui-button-disabled');
    }

    if (this.customClass) {
      classes.push(this.customClass);
    }

    return classes.join(' ');
  }
}