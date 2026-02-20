import { MatDateFormats } from '@angular/material/core';
import { Injectable } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

// ✅ Función utilitaria para timestamp legible (ejemplo: "11-9-2025__15-22-45")
export function getCurrentDateTime(): string {
  const date = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}__` +
    `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

// ✅ Formatos personalizados de Angular Material
export const MY_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'DD/MM/YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'DD/MM/YYYY',
  },
};

@Injectable()
export class CustomDateAdapter extends NativeDateAdapter {
  override format(date: Date, displayFormat: Object): string {
    if (displayFormat === 'input') {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    }
    return super.format(date, displayFormat);
  }

  // ✅ Función privada común para generar fecha/hora legible
  private getFormattedDateTime(): string {
    const date = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');

    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${day}/${month}/${year} a las ${hours}:${minutes}:${seconds} h`;
  }

  private getFormattedCurrentDateTime(): string {
  return dayjs()
    .locale('es')
    .format('DD/MM/YYYY [a las] hh:mm:ss A');
  }

  generarMensajeActasObservadas(): string {
    return `De acuerdo a la actualización del ${this.getFormattedCurrentDateTime()}, no se cuenta con actas observadas en el criterio de búsqueda seleccionado.`;
  }

  generarMensajeConsultasAvanzadas(): string {
    return `De acuerdo a la actualización del ${this.getFormattedCurrentDateTime()}, no se cuenta con actas en el criterio de búsqueda seleccionado.`;
  }

  generarMensajeMisRepoprtes(): string {
    return `De acuerdo a la actualización del ${this.getFormattedCurrentDateTime()}, no se cuenta con reportes en el criterio de búsqueda seleccionado.`;
  }
}
