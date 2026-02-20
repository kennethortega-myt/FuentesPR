import { Component, Input, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

import { EnumCodigoEstadoActaLineaTiempo } from '../../helpers/enums';
import { LineaTiempo } from '../../interfaces/output/acta-observada/linea-tiempo.model';

@Component({
  selector: 'app-linea-tiempo',
  templateUrl: './linea-tiempo.component.html',
  standalone: true,
  imports: [CommonModule, MatTooltipModule],
})
export class LineaTiempoComponent {
  EnumCodigoEstadoActaLineaTiempo = EnumCodigoEstadoActaLineaTiempo;
  @Input({ required: true }) lineasTiempo?: [LineaTiempo];
  @Input({ required: true }) mensaje?: string;

  esPantallaChica = false;

  constructor() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.esPantallaChica = window.innerWidth < 960;
  }

  obtenerRutaIcono(lineaTiempo: LineaTiempo): string {
    const ACTA_ICONS: Record<string, string> = {
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_DIGITALIZACION]: "assets/img/icons/estado-actas/ico_digitalizacion.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_DIGITACION]: "assets/img/icons/estado-actas/ico_digitacion.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_CONTABILIZADA]: "assets/img/icons/estado-actas/ico_acta_contabilizada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_OBSERVADA]: "assets/img/icons/estado-actas/ico_observada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_PARA_ENVIO_JEE]: "assets/img/icons/estado-actas/ico_jee.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_RECEPCION_RESOLUCION]: "assets/img/icons/estado-actas/ico_recepcion.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_PROCESADA_RESOLUCION]: "assets/img/icons/estado-actas/ico_acta_contabilizada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_MESA_NO_INSTALADA]: "assets/img/icons/estado-actas/ico_noencontrada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_EXTRAVIADA]: "assets/img/icons/estado-actas/ico_noencontrada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_RESOLUCIÓN_DE_ONPE]: "assets/img/icons/estado-actas/ico_resolucion.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_SINIESTRADA]: "assets/img/icons/estado-actas/ico_siniestrada.svg",
      [EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_RESOLUCION_DEL_JEE]: "assets/img/icons/estado-actas/ico_jee.svg",
    };

    return ACTA_ICONS[lineaTiempo.codigoEstadoActa ?? ""] ?? "";
  }

  obtenerDescripcion(lineaTiempo: LineaTiempo, reducir: boolean = false): string {
    let returnString = '';
    const limpiarDuplicados = (desc: string | null | undefined): string => {
      if (!desc) return '';
      return [...new Set(desc.split(',').map(d => d.trim()))].join(', ');
    };

    if (lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_OBSERVADA) {
      returnString = limpiarDuplicados(lineaTiempo.descripcionEstadoActaResolucion);
    } else {
      returnString = limpiarDuplicados(lineaTiempo.descripcionEstadoActa);
    }

    const shouldReduce = reducir || (this.esPantallaChica && lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_OBSERVADA);

    return shouldReduce ? this.getDescripcionReducida(returnString) : returnString;
  }

  getDescripcionReducida(desc: string | null | undefined): string {
    if (!desc) return '';
    let maxLength = 17;
    return desc.length >= maxLength ? desc.substring(0, maxLength) + '...' : desc;
  }

  limpiarDescripcionRepetida(descripcion: string | null | undefined): string {
    if (!descripcion) return '';

    const normalizar = (texto: string) =>
        texto
        .normalize('NFD')
        .replaceAll(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

    const elementosUnicos = new Map<string, string>();

    const elementos = descripcion.split(',');
    for (const original of elementos) {
      const clave = normalizar(original);

      if (!elementosUnicos.has(clave)) {
        elementosUnicos.set(clave, original.trim());
      }
    }
    return Array.from(elementosUnicos.values()).join(', ');
  }

  isActaObservada(lineaTiempo: LineaTiempo): boolean {
    return lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_OBSERVADA;
  }

  isActaRoja(lineaTiempo: LineaTiempo): boolean {
    return lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_PARA_ENVIO_JEE ||
           lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_OBSERVADA ||
           lineaTiempo.codigoEstadoActa === EnumCodigoEstadoActaLineaTiempo.CODIGO_ESTADO_ACTA_RESOLUCION_DEL_JEE;
  }
}
