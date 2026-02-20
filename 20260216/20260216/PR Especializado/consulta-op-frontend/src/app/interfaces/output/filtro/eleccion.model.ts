import { FormControl } from "@angular/forms";

export class Eleccion {
  id?: number;
  nombre?: string;
}

export interface FiltroUbigeoData {
  tipoEleccion: number;
  tipoReporte?: number;
  mostrarReporte?: boolean;
}

export interface PopupFiltroUbigeoForm {
  tipoEleccion: FormControl<number>;
  tipoReporte: FormControl<number>;
}