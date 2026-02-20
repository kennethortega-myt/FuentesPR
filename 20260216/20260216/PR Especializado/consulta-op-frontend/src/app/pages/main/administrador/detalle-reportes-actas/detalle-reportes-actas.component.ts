import { Component, inject, OnInit } from '@angular/core';
import { filter, finalize, switchMap, take, tap } from 'rxjs';
import dayjs from 'dayjs';

import {
  ICONOS,
  IReportConfigData,
  IReportConfigFront,
} from './detalle-reportes.interfaces';
import { EnumIdEleccion } from '../../../../helpers/enums';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { SettingReportActasService } from '../../../../services/setting-report-actas.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { formatNameElection } from '../../../../helpers/funciones';
import { IConfigRequestParams } from '../configurar-reportes/configurar-reportes.interfaces';
import { DialogService } from '../../../../services/dialog.service';
import { PopupEditarParametrosActasComponent } from '../configurar-reporte-descarga-actas/popup-editar-parametros-actas/popup-editar-parametros-actas.component';
import { ComponentsModule } from "../../../../components/components.module";
import { LoadingService } from '../../../../components/loading/loading.service';

@Component({
  selector: 'app-detalle-reportes-actas',
  templateUrl: './detalle-reportes-actas.component.html',
  styleUrl: '../detalle-reportes/detalle-reportes.component.scss',
  imports: [TranslateModule, DatePipe, MatTooltipModule, ComponentsModule]

})
export class DetalleReportesActasComponent implements OnInit {
  private readonly dialogService = inject(DialogService);

  public reportConfigList: IReportConfigFront[] = [];

  constructor(
    private readonly settingReportService: SettingReportActasService,
    public readonly dialog: MatDialog,
    private readonly loadingService: LoadingService
  ) { }

  ngOnInit(): void {
    this.listReports();
  }

  editarparametros(item: IReportConfigFront): void {
    const dialogRef = this.dialog.open(PopupEditarParametrosActasComponent, {
      width: '800px', // Ancho del modal
      minWidth: '60%',
      maxWidth: '98%',
      panelClass: 'modal-resolucion',
      data: item,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadingService.hide();
        this.listReports();
        this.alertSuccess();
      }
    });
  }

  private alertSuccess(): void {
    this.loadingService.hide();
    this.dialogService.mostrarMensajeExitoConCallback(
      `Actualización exitosa`,
      () => {
        this.dialogService.cerrarUltimoDialog();
      }
    );
  }

  listReports() {
    this.settingReportService
      .getAllReportsConfigurations$()
      .pipe(take(1))
      .subscribe((response) => {
        if (response.success) {
          this.reportConfigList = this.getFormattedList(response.data!);
        } else {
          console.error('getAllReportsConfigurations error');
        }
      });
  }

  detenerReporte(item: IReportConfigFront): void {
    const nuevoEstado = item.estado === 1 ? 0 : 1;

    const mensaje = nuevoEstado === 0
      ? '¿Está seguro de detener la generación automática de reportes?'
      : '¿Está seguro de reanudar la generación automática de reportes?';

    this.dialogService.mostrarMensajeConfirmacion(mensaje)
      .pipe(
        take(1),
        filter(Boolean), // Solo continúa si confirma
        tap(() => this.loadingService.show()),
        switchMap(() =>
          this.settingReportService.updateReportConfiguration$({
            id: item.id,
            estado: nuevoEstado
          } as IConfigRequestParams)
        ),
        take(1),
        finalize(() => this.loadingService.hide())
      )
      .subscribe({
        next: ({ success }) => {
          if (!success) {
            console.error('Error al actualizar configuración de reporte');
            return;
          }

          this.listReports();
          this.alertSuccess();
        },
        error: (err) => {
          console.error('Error en el proceso:', err);
          this.dialogService.cerrarUltimoDialog();
        }
      });
  }

  /**
   * 2.1 Lógica de Ejecución Manual
   */
  generarReporteManual(item: IReportConfigFront): void {
    if (!item?.id) return;

    this.loadingService.show();

    this.settingReportService.generarReporteManual$(item.id)
      .pipe(
        take(1),
        finalize(() => this.loadingService.hide())
      )
      .subscribe({
        next: ({ success, data }) => {
          if (!success) {
            this.dialogService.mostrarMensajeError(
              data?.mensaje || 'Ocurrió un error inesperado'
            );
            return;
          }

          this.dialogService.mostrarMensajeExitoConCallback(
            data?.mensaje || 'Proceso completado con éxito.',
            () => {
              this.dialogService.cerrarUltimoDialog();
              this.listReports();
            }
          );
        },
        error: () => {
          this.dialogService.mostrarMensajeError(
            'Error de conexión con el servidor'
          );
        }
      });
  }

  private getFormattedList(list: IReportConfigData[]): IReportConfigFront[] {
    return list
      .map((elem): IReportConfigFront => ({
        id: elem.id,
        fechaDeInicio: dayjs(elem.fechaInicio).format('DD/MM/YYYY'),
        horaDeInicio: this.getHora(elem.horaInicio),
        icono: this.getIconFromElectionId(elem.eleccionId),
        periodo: this.getPeriodo(elem),
        tipoDeEleccion: formatNameElection(elem.eleccion),
        tipoDePeriodo: elem.tipoReporte === 1 ? 'Tiempo' : 'PORCENTAJE',
        tipoGeneracionReporteVal: elem.tipoGeneracionReporteVal,
        fechaInicio: elem.fechaInicio,
        estado: elem.estado
      }))
      .reverse();
  }

  private readonly electionIconMap: Record<number, string> = {
    [EnumIdEleccion.ID_ELECCION_PRESIDENCIAL]: ICONOS.presidencial,
    [EnumIdEleccion.ID_ELECCION_PARLAMENTO_ANDINO]: ICONOS.parlamento_andino,
    [EnumIdEleccion.ID_ELECCION_CONGRESAL]: ICONOS.diputados,
    [EnumIdEleccion.ID_ELECCION_DIPUTADOS]: ICONOS.diputados,
    [EnumIdEleccion.ID_ELECCION_SENADORES_MULTIPLE]: ICONOS.senadoresDEM,
    [EnumIdEleccion.ID_ELECCION_SENADORES_UNICO]: ICONOS.senadoresDEU,
  };

  private getIconFromElectionId(electionId: number): string {
    return this.electionIconMap[electionId] ?? '';
  }

  private formatTiempoEnHorasOMinutos(valor: number): string {
    if (valor < 60) return `${valor} minutos`;

    const horas = valor / 60;
    return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  }

  private getPeriodo(elem: IReportConfigData): string {
    const { tipoGeneracionReporte, tipoGeneracionReporteVal } = elem;

    if (!tipoGeneracionReporteVal) return '-';

    if (tipoGeneracionReporte === 1) {
      return this.formatTiempoEnHorasOMinutos(tipoGeneracionReporteVal);
    }

    if (tipoGeneracionReporte === 2) {
      return `${tipoGeneracionReporteVal} %`;
    }

    return '';
  }

  private getHora(hora: string): string {
    const horaArr = hora.split('.');
    const currentHora = horaArr[0];
    return `${currentHora} horas`;
  }
}
