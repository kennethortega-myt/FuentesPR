import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  MatPaginator,
  MatPaginatorIntl,
  PageEvent,
} from '@angular/material/paginator';
import { Subject, take, takeUntil } from 'rxjs';
import dayjs from 'dayjs';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

import {
  IReportListData,
  ReporteApiService,
} from '../../../services/reporte-api.service';
import {
  TAMANIO_PAGINA,
  TIME_BETWWEN_MODULES,
} from '../../../helpers/constantes';
import { getCurrentDateTime } from '../../../helpers/datetime-helper.common';
import { ComponentsModule } from '../../../components/components.module';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TipoEleccion } from '../../../interfaces/output/tipo-eleccion.model';
import { MatSelectModule } from '@angular/material/select';
import { getEncryptStorageEleccionValue } from '../../../helpers/encrypt-storage-eleccion';
import { ListarEleccionesResumenGeneralInput } from '../../../interfaces/input/resumen-general/listar-elecciones-resumen-general-input';
import { ELECCION_DEFAULT, EnumTipoFiltro } from '../../../helpers/enums';
import { ResumenGeneralApiService } from '../../../services/resumen-general-api.service';
import { ReporteListarInput } from '../../../interfaces/input/reporte/reporte-listar-input';
import { TranslateModule } from '@ngx-translate/core';
import { LoadingService } from '../../../components/loading/loading.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { PopupFiltroUbigeoComponent } from '../../../components/popup-filtro-ubigeo/popup-filtro-ubigeo.component';
import { FiltroUbigeoData } from '../../../interfaces/output/filtro/eleccion.model';


export interface PeriodicElement {
  fecha: string;
  tipo: string;
  tipoe: string;
  porcentaje: string;
  ambito: string;
  dep: string;
  prov: string;
  dist: string;
  estado: number;
  repo: string;
}

export interface IReportListTableInformation2 {
  dataSourceTotals: PeriodicElement[];
  pageSize: number;
  totalPages: number;
  totalRegisters: number;
  currentPage: number;
}

@Component({
  selector: 'app-reportes-automaticos',
  templateUrl: './reportes-automaticos.component.html',
  imports: [MatTableModule, ComponentsModule, CommonModule, MatPaginator, ReactiveFormsModule, MatSelectModule, TranslateModule , MatExpansionModule ],
})
export class ReportesAutomaticosComponent
  extends MatPaginatorIntl
  implements OnInit, OnDestroy
{
  displayedColumns: string[] = [
    'fecha',
    'tipo',
    'tipoe',
    'porcentaje',
    'ambito',
    'estado',
    'repo',
  ];
  private readonly _bottomSheet = inject(MatBottomSheet);

  override itemsPerPageLabel = 'Registros por página';
  override nextPageLabel = 'Siguiente página';
  override previousPageLabel = 'Página anterior';

  private readonly formBuilder = inject(FormBuilder);
  form = this.formBuilder.group({
    tipoEleccion: [{ value: 0, disabled: false }],
    tipoReporte: [{ value: 0, disabled: false }],
  });
  listaEleccion: TipoEleccion[] = [];

  public tableInformation: IReportListTableInformation2 = {
    dataSourceTotals: [],
    pageSize: TAMANIO_PAGINA,
    totalPages: 0,
    totalRegisters: 0,
    currentPage: 0,
  } as IReportListTableInformation2;

  public isLoadingReportList = false;
  public isFirstRequest = true;

  private readonly destroy$ = new Subject<boolean>();
  isContentReady: boolean = false;

  constructor(
    private readonly reporteApiService: ReporteApiService,
    private readonly resumenGeneralApiService: ResumenGeneralApiService,
    private readonly loadingService: LoadingService
  ) {
    super();
  }

  // Modifica el rango que se muestra
  override getRangeLabel = function (
    page: number,
    pageSize: number,
    length: number
  ): string {
    // Si no hay registros, muestra "1 de 1"
    if (length === 0) {
      return `1 de 1`;
    }
    // Si hay registros, calcula normalmente
    const totalPages = Math.ceil(length / pageSize);
    return `${page + 1} de ${totalPages}`;
  };

  ngOnInit(): void {
    this.loadingService.show();
    this.isContentReady = false;
    setTimeout(() => {
      this.listarOpciones();
      this.valuesChanges();
      this.loadingService.hide();
      this.loadReportesAutomaticos();
    }, TIME_BETWWEN_MODULES);
  }

  valuesChanges(): void {
    this.form
      .get('tipoEleccion')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (value) => {
          this.form.get('tipoEleccion')?.setValue(value, { emitEvent: false });
          this.loadReportesAutomaticos()
        },
      });
  }

  listarOpciones(){
    const idProcesoPrincipal = getEncryptStorageEleccionValue('ID_ELECCION_PRINCIPAL');

    let data: ListarEleccionesResumenGeneralInput = new ListarEleccionesResumenGeneralInput();
    data.activo = 1;
    data.idProceso = idProcesoPrincipal //1;
    data.tipoFiltro = EnumTipoFiltro.ELECCION;

    this.resumenGeneralApiService
    .listarElecciones(data)
    .pipe(take(1))
    .subscribe({
      next: (result) => {
        if (result.success) {
          this.listaEleccion = result.data;
        }
      },
    });
  }

  public descargarDocumento(element: PeriodicElement) {
    this.reporteApiService.descargarExcelDesdeRepositorio(element.repo)
    .subscribe(response => {

      if (!response.body) {
        console.error('No se recibió el archivo');
        return;
      }

      const blob: Blob = response.body;
      const a = document.createElement('a');
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = `reporte_automatico_${getCurrentDateTime()}.zip`;
      a.click();
      URL.revokeObjectURL(objectUrl);
    });
  }

  public loadReportesAutomaticos() {

    setTimeout(() => {
      let data: ReporteListarInput = this.getFormData();

      this.tableInformation.dataSourceTotals = [];
      this.isLoadingReportList = true;
      this.reporteApiService
        .listarReportesAutomaticos$(data)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.isFirstRequest = false;
            this.isLoadingReportList = false;
            if (response.success) {
              this.tableInformation.dataSourceTotals =
                this.getFormattedDataSource(response.data?.content!);
              this.tableInformation.totalPages = response.data?.totalPaginas ?? 0;
              this.tableInformation.totalRegisters =
                response.data?.totalRegistros ?? 0;
              this.tableInformation.currentPage = 0;
              this.tableInformation.pageSize =
                response.data?.content.length ?? TAMANIO_PAGINA;
            } else {
              this.tableInformation.totalRegisters = 0;
              console.error('listarReportesAutomaticos$ error');
            }
          },
        });
        this.isContentReady = true;
    }, 0);
  }

  limpiar() {
    this.form.get('tipoEleccion')?.setValue(0, { emitEvent: false });
    this.loadReportesAutomaticos();
  }

  getFormData() : ReporteListarInput{
    const {
      tipoEleccion: eleccion,
    } = this.form.value;

    let data: ReporteListarInput = new ReporteListarInput();
    data.usuarioConsulta = 'automatico';
    if (eleccion != 0) data.tipoEleccion = Number(eleccion)

    return data;
  }

  public handlePageEvent(pageEvent: PageEvent) {
    let data: ReporteListarInput = this.getFormData();

    this.tableInformation.dataSourceTotals = [];
    this.isLoadingReportList = true;
    this.reporteApiService
      .listarReportesAutomaticos$(data, pageEvent.pageIndex, TAMANIO_PAGINA)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isFirstRequest = false;
          this.isLoadingReportList = false;
          if (response.success) {
            this.tableInformation.dataSourceTotals = this.getFormattedDataSource(response.data?.content!);
            this.tableInformation.currentPage = response.data?.paginaActual ?? 0;
            this.tableInformation.pageSize = TAMANIO_PAGINA;
          } else {
            console.error('listarReportesAutomaticos$ error');
          }
        },
      });
  }

  private getFormattedDataSource(
    responseData: IReportListData[]
  ): PeriodicElement[] {
    const sortedData = [...responseData].sort((a, b) => {
      return b.fechaConsulta - a.fechaConsulta;
    });
    return sortedData.map((item) => {
        return {
          ambito: item.ambitoGeografico,
          dep: item.ubigeoNivel1,
          prov: item.ubigeoNivel2,
          dist: item.ubigeoNivel3,
          estado: item.estado,
          fecha: dayjs(item.fechaConsulta).format('DD/MM/YYYY hh:mm a'),
          porcentaje: item.porcentajeActasContabilizadas,
          repo: item.idArchivo,
          tipo: item.tipoReporte,
          tipoe: item.tipoEleccion,
        } as PeriodicElement;
      });
  }

  get rangeLabel(): string {
    if (!this.tableInformation) return '';
    const { currentPage, pageSize, totalRegisters } = this.tableInformation;

    const startIndex = currentPage * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRegisters);

    return `Mostrando ${startIndex + 1} – ${endIndex} de ${totalRegisters} registros`;
  }

  openModalBusqueda(): void {
    const popupData: FiltroUbigeoData = {
      tipoEleccion: this.form.get('tipoEleccion')?.value ?? ELECCION_DEFAULT,
      mostrarReporte: false
    };

    const ref = this._bottomSheet.open(PopupFiltroUbigeoComponent, {
      panelClass: 'menu-movil',
      data: popupData
    });

    ref.afterDismissed().subscribe((valorSeleccionado) => {
      if (!valorSeleccionado) return;
      if (valorSeleccionado.tipoEleccion != null) {
        this.form.get('tipoEleccion')?.setValue(valorSeleccionado.tipoEleccion);
      }
    });
  }

  getEstadoIcon(estado: number): { icon: string; alt: string } {
    const estados: Record<number, { icon: string; alt: string }> = {
      1: { icon: 'assets/icon-timer.svg', alt: 'En Proceso' },
      2: { icon: 'assets/icon-check.svg', alt: 'Terminado' },
      3: { icon: 'assets/icono_no_data.svg', alt: 'Sin Data en BD' }
    };

    return estados[estado] ?? {
      icon: 'assets/icono_no_data.svg',
      alt: 'No subido al sftp'
    };
  }

  getRepoIcon(repo: boolean): string {
    return repo
      ? 'assets/icon-file-active.svg'
      : 'assets/icon-file-inactive.svg';
  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  }

}
