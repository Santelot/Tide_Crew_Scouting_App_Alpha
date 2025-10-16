import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';

@Component({
  selector: 'vui-date-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePickerModule],
  templateUrl: './vui-date-picker.component.html',
  styleUrls: ['./vui-date-picker.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VuiDatePickerComponent),
      multi: true
    }
  ]
})
export class VuiDatePickerComponent implements ControlValueAccessor {
  @Input() placeholder: string = 'Select a date';
  @Input() dateFormat: string = 'mm/dd/yy';
  @Input() showTime: boolean = false;
  @Input() showIcon: boolean = true;
  @Input() disabled: boolean = false;
  @Input() minDate: Date | undefined;
  @Input() maxDate: Date | undefined;
  @Input() selectionMode: 'single' | 'multiple' | 'range' = 'single';
  @Input() inline: boolean = false;
  @Input() showButtonBar: boolean = false;
  @Input() iconDisplay: 'button' | 'input' = 'button';
  
  @Output() dateSelect = new EventEmitter<Date | Date[]>();
  @Output() dateChange = new EventEmitter<Date | Date[]>();

  value: Date | Date[] | null = null;
  
  private onChange: any = () => {};
  private onTouched: any = () => {};

  onDateSelect(event: any): void {
    this.dateSelect.emit(event);
    this.onChange(this.value);
  }

  onValueChange(event: any): void {
    this.value = event;
    this.dateChange.emit(event);
    this.onChange(event);
  }

  // ControlValueAccessor methods
  writeValue(value: Date | Date[] | null): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}