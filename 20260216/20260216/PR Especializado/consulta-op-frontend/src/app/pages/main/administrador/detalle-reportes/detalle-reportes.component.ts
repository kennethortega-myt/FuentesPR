import { Component, inject, OnInit } from '@angular/core';
import { take } from 'rxjs';
import dayjs from 'dayjs';

import { SettingReportService } from '../../../../services/setting-report.service';
import {
  ICONOS,
  IReportConfigData,
  IReportConfigFront,
} from './detalle-reportes.interfaces';
import { EnumIdEleccion } from '../../../../helpers/enums';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { PopupEditarParametrosComponent } from '../configurar-reportes/popup-editar-parametros/popup-editar-parametros.component';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DialogService } from '../../../../services/dialog.service';
import { IConfigRequestParams } from '../configurar-reportes/configurar-reportes.interfaces';
import { formatNameElection } from '../../../../helpers/funciones';
import { ComponentsModule } from '../../../../components/components.module';
import { LoadingService } from '../../../../components/loading/loading.service';

@Component({
  selector: 'app-detalle-reportes',
  templateUrl: './detalle-reportes.component.html',
  styleUrl: './detalle-reportes.component.scss',
  imports: [TranslateModule, DatePipe, MatCheckboxModule, MatTooltipModule, ComponentsModule],
})
export class DetalleReportesComponent implements OnInit {

  private readonly dialogService = inject(DialogService);
  private readonly settingReportService = inject(SettingReportService);
  public reportConfigList: IReportConfigFront[] = [];

  constructor(
    public dialog: MatDialog,
    private readonly loadingService: LoadingService
  ) { }

  ngOnInit(): void {
    this.listReports();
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

  detenerReporte(item: IReportConfigFront) {
    const nuevoEstado = item.estado === 1 ? 0 : 1;
    const mensaje =
      nuevoEstado === 0
        ? '¿Está seguro de detener la generación automática de reportes?'
        : '¿Está seguro de reanudar la generación automática de reportes?';
    this.dialogService.mostrarMensajeConfirmacion(mensaje).subscribe({
      next: (result) => {
        if (result) {
          const params = {
            id: item.id,
            estado: nuevoEstado
          } as IConfigRequestParams;
          this.settingReportService
            .updateReportConfiguration$(params)
            .pipe(take(1))
            .subscribe((response) => {
              if (response.success) {
                this.loadingService.hide();
                this.listReports();
                this.alertSuccess();
              } else {
                console.error('Error al actualizar configuración de reporte');
              }
            });
        }
      },
      error: (err) => {
        console.error('Error en confirmación:', err)
        this.dialogService.cerrarUltimoDialog();
      },
    });
  }

  /**
   * 2.1 Lógica de Ejecución Manual
   */
  generarReporteManual(item: IReportConfigFront) {
    if (!item.id) return;
    this.loadingService.show();
    this.settingReportService.generarReporteManual$(item.id)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          this.loadingService.hide();
          if (response.success) {
            this.dialogService.mostrarMensajeExitoConCallback(
              response.data?.mensaje || 'Proceso completado con éxito.',
              () => {
                this.dialogService.cerrarUltimoDialog();
                this.listReports(); // Recargar la lista principal
              }
            );
          } else {
            this.dialogService.mostrarMensajeError(
              response.data?.mensaje || 'Ocurrió un error inesperado'
            );
          }
        },
        error: (err) => {
          this.loadingService.hide();
          this.dialogService.mostrarMensajeError('Error de conexión con el servidor');
        }
      });
  }

  editarparametros(item: IReportConfigFront) {
    const dialogRef = this.dialog.open(PopupEditarParametrosComponent, {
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

  private getFormattedList(list: IReportConfigData[]): IReportConfigFront[] {
    const currentList = list.map((elem) => {
      return {
        ...elem,
        tipoDeEleccion: formatNameElection(elem.eleccion),
        fechaDeInicio: dayjs(elem.fechaInicio).format('DD/MM/YYYY'),
        horaDeInicio: this.getHora(elem.horaInicio),
        icono: this.getIconFromElectionId(elem.eleccionId),
        periodo: this.getPeriodo(elem),
        tipoDePeriodo: elem.tipoReporte == 1 ? 'Tiempo' : 'PORCENTAJE'
      } as IReportConfigFront;
    });
    const sortList: IReportConfigFront[] = [];
    for (let index = 0; index < currentList.length; index++) {
      sortList.push(currentList[currentList.length - index - 1]);
    }
    return sortList;
  }

  private getIconFromElectionId(electionId: number): string {
    if (electionId == EnumIdEleccion.ID_ELECCION_PRESIDENCIAL) {
      return ICONOS.presidencial;
    }
    if (electionId == EnumIdEleccion.ID_ELECCION_PARLAMENTO_ANDINO) {
      return ICONOS.parlamento_andino;
    }
    if (electionId == EnumIdEleccion.ID_ELECCION_CONGRESAL ||
      electionId == EnumIdEleccion.ID_ELECCION_DIPUTADOS) {
      return ICONOS.diputados;
    }
    if (electionId == EnumIdEleccion.ID_ELECCION_SENADORES_MULTIPLE) {
      return ICONOS.senadoresDEM;
    }
    if (electionId == EnumIdEleccion.ID_ELECCION_SENADORES_UNICO) {
      return ICONOS.senadoresDEU;
    }
    return '';
  }

  private getPeriodo(elem: IReportConfigData): string {
    if (!elem.tipoGeneracionReporteVal) {
      return '-';
    }
    if (elem.tipoGeneracionReporte == 1) {
      if (elem.tipoGeneracionReporteVal < 60) {
        return `${elem.tipoGeneracionReporteVal} minutos`;
      }
      const horas = elem.tipoGeneracionReporteVal / 60;
      if (horas == 1) {
        return `${horas} hora`;
      }
      return `${horas} horas`;
    }
    if (elem.tipoGeneracionReporte == 2) {
      return `${elem.tipoGeneracionReporteVal} %`;
    }
    return '';
  }

  private getHora(hora: string): string {
    const horaArr = hora.split('.');
    const currentHora = horaArr[0];
    return `${currentHora} horas`;
  }
}
