import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobeComponent } from '../../components/globe/globe.component';
// Update the import path to the correct location of VuiAlertComponent
import { VuiAlertComponent } from '../../components/vui-alert/vui-alert.component';
// Update the import path to the correct location of VuiAvatarComponent
import { VuiAvatarComponent } from '../../components/vui-avatar/vui-avatar.component';
import { VuiBadgeComponent } from '../../components/vui-badge/vui-badge.component';
// Update the import path to the correct location of VuiBadgeDotComponent
import { VuiBadgeDotComponent } from '../../components/vui-badge-dot/vui-badge-dot.component';
// Update the import path to the correct location of VuiBoxComponent
import { VuiBoxComponent } from '../../components/vui-box/vui-box.component';
import { VuiButtonComponent } from '../../components/vui-button/vui-button.component';
import { VuiDatePickerComponent } from '../../components/vui-date-picker/vui-date-picker.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [VuiBoxComponent, VuiButtonComponent, VuiDatePickerComponent, FormsModule],
  template: `
    <!-- Contenedor Flex básico -->
    <vui-box display="flex" alignItems="center" gap="2">
      <span>Item 1</span>
      <span>Item 2</span>
    </vui-box>

    <!-- Box con color de fondo y padding -->
    <vui-box 
      bgColor="info" 
      [p]="3" 
      borderRadius="lg"
      color="white">
      Contenido con fondo azul
    </vui-box>

    <!-- Box con gradiente -->
    <vui-box 
      variant="gradient"
      bgColor="primary"
      [p]="2"
      borderRadius="md"
      shadow="lg">
      Contenido con gradiente
    </vui-box>

    <!-- Layout complejo -->
    <vui-box 
      display="flex" 
      flexDirection="column" 
      gap="3"
      [mb]="4">
      <vui-box 
        display="flex" 
        justifyContent="space-between"
        alignItems="center">
        <span>Izquierda</span>
        <span>Derecha</span>
      </vui-box>
    </vui-box>

    <!-- Selector simple -->
<vui-date-picker 
  placeholder="Selecciona fecha"
  [(ngModel)]="fecha">
</vui-date-picker>

<!-- Rango de fechas -->
<vui-date-picker 
  placeholder="Rango de fechas"
  selectionMode="range"
  [showButtonBar]="true"
  [(ngModel)]="rangoFechas">
</vui-date-picker>

<!-- Con fecha y hora -->
<vui-date-picker 
  placeholder="Fecha y hora"
  [showTime]="true"
  dateFormat="dd/mm/yy"
  [(ngModel)]="fechaHora">
</vui-date-picker>

<!-- Con restricciones -->
<vui-date-picker 
  placeholder="Solo fechas futuras"
  [minDate]="hoy"
  [(ngModel)]="fechaFutura">
</vui-date-picker>

<!-- Multiple fechas -->
<vui-date-picker 
  placeholder="Múltiples fechas"
  selectionMode="multiple"
  [(ngModel)]="fechasMultiples">
</vui-date-picker>

<!-- Calendario inline -->
<vui-date-picker 
  [inline]="true"
  [showButtonBar]="true"
  [(ngModel)]="fechaInline">
</vui-date-picker>

<!-- Icon button pequeño -->
<vui-button 
  [iconOnly]="true" 
  size="small"
  variant="outlined" 
  color="info">
  <span class="material-icons" style="font-size: 16px;">favorite</span>
</vui-button>

<!-- Icon button mediano -->
<vui-button 
  [iconOnly]="true" 
  variant="contained" 
  color="success">
  <span class="material-icons">check</span>
</vui-button>

<!-- Icon button grande -->
<vui-button 
  [iconOnly]="true" 
  size="large"
  variant="gradient" 
  color="primary">
  <span class="material-icons">add</span>
</vui-button>

<!-- Icon button circular -->
<vui-button 
  [iconOnly]="true" 
  [circular]="true"
  variant="outlined" 
  color="info">
  <span class="material-icons">play_arrow</span>
</vui-button>

  `
})
export class StudentChatbot {
  selectedDate: Date | null = null;
  fecha: Date | null = null;
  rangoFechas: Date[] | null = null;
  fechaHora: Date | null = null;
  fechaInline: Date | null = null;
  fechaFutura: Date | null = null;
  fechasMultiples: Date[] | null = null;
  hoy: Date = new Date();

  handleClick(): void {
    // Implement your click logic here
    console.log('Button clicked!');
  }
}