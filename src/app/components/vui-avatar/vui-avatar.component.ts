import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export type VuiAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
export type VuiAvatarBgColor = 
  | 'transparent' 
  | 'primary' 
  | 'secondary' 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'light' 
  | 'dark';
export type VuiAvatarShadow = 
  | 'none' 
  | 'xs' 
  | 'sm' 
  | 'md' 
  | 'lg' 
  | 'xl' 
  | 'xxl' 
  | 'inset';
export type VuiAvatarVariant = 'circular' | 'rounded' | 'square';

@Component({
  selector: 'vui-avatar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-avatar.component.html',
  styleUrls: ['./vui-avatar.component.css']
})
export class VuiAvatarComponent implements OnInit {
  @Input() src?: string;
  @Input() alt: string = 'avatar';
  @Input() size: VuiAvatarSize = 'md';
  @Input() bgColor: VuiAvatarBgColor = 'transparent';
  @Input() shadow: VuiAvatarShadow = 'none';
  @Input() variant: VuiAvatarVariant = 'circular';
  @Input() customClass?: string;

  // Para avatares con iniciales en lugar de imagen
  initials: string = '';
  showInitials: boolean = false;

  ngOnInit(): void {
    // Si no hay src, intentar generar iniciales del alt
    if (!this.src && this.alt) {
      this.generateInitials(this.alt);
    }
  }

  onImageError(): void {
    // Si la imagen falla al cargar, mostrar iniciales
    this.showInitials = true;
    if (!this.initials && this.alt) {
      this.generateInitials(this.alt);
    }
  }

  private generateInitials(name: string): void {
    const words = name.trim().split(' ').filter(word => word.length > 0);
    
    if (words.length === 0) {
      this.initials = '?';
    } else if (words.length === 1) {
      this.initials = words[0].substring(0, 2).toUpperCase();
    } else {
      this.initials = (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    
    this.showInitials = true;
  }

  getAvatarClasses(): string {
    const classes = [
      'vui-avatar',
      `vui-avatar-${this.size}`,
      `vui-avatar-${this.bgColor}`,
      `vui-avatar-shadow-${this.shadow}`,
      `vui-avatar-variant-${this.variant}`
    ];

    if (this.customClass) {
      classes.push(this.customClass);
    }

    return classes.join(' ');
  }
}