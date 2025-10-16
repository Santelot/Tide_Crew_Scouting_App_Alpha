import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

export type VuiAlertColor = 
  | 'primary' 
  | 'secondary' 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'light' 
  | 'dark' 
  | 'lightblue';

@Component({
  selector: 'vui-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vui-alert.component.html',
  styleUrls: ['./vui-alert.component.css'],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ])
  ]
})
export class VuiAlertComponent implements OnInit {
  @Input() color: VuiAlertColor = 'info';
  @Input() dismissible: boolean = false;
  @Output() onDismiss = new EventEmitter<void>();

  visible: boolean = true;

  ngOnInit(): void {
    // Componente inicializado
  }

  handleDismiss(): void {
    this.visible = false;
    // Esperar a que la animación termine antes de emitir el evento
    setTimeout(() => {
      this.onDismiss.emit();
    }, 300);
  }

  getAlertClasses(): string {
    return `vui-alert vui-alert-${this.color}`;
  }
}