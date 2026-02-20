import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  IReportListData,
  ReporteApiService,
} from '../../../services/reporte-api.service';
import { Subject, take, takeUntil } from 'rxjs';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import {
  DISPLAYED_COLUMNS_KEY,
  IReportListTableInformation,
  RLPeriodicElement,
} from './interfaces/report-list.interfaces';

import { JwtDecodeService } from '../../../services/jwt-decode.service';
import {
  MENSAJE_BUSQUEDA_POR_FECHAS,
  LISTA_TIPO_REPORTE,
  TIME_BETWWEN_MODULES,
} from '../../../helpers/constantes';
import { CustomDateAdapter, getCurrentDateTime } from '../../../helpers/datetime-helper.common';
import { CommonModule } from '@angular/common';
import { ComponentsModule } from '../../../components/components.module';
import { ReporteListarInput } from '../../../interfaces/input/reporte/reporte-listar-input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { TipoEleccion } from '../../../interfaces/output/tipo-eleccion.model';
import { ResumenGeneralApiService } from '../../../services/resumen-general-api.service';
import { getEncryptStorageEleccionValue } from '../../../helpers/encrypt-storage-eleccion';
import { ListarEleccionesResumenGeneralInput } from '../../../interfaces/input/resumen-general/listar-elecciones-resumen-general-input';
import { ELECCION_DEFAULT, EnumTipoFiltro } from '../../../helpers/enums';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LoadingService } from '../../../components/loading/loading.service';
import { PopupFiltroUbigeoComponent } from "../../../components/popup-filtro-ubigeo/popup-filtro-ubigeo.component";
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { FiltroUbigeoData } from '../../../interfaces/output/filtro/eleccion.model';

dayjs.extend(utc);

@Component({
  selector: 'app-descargas',
  templateUrl: './descargas.component.html',
  providers: [
    { provide: CustomDateAdapter },
  ],
  imports: [
    MatTableModule,
    MatPaginatorModule,
    CommonModule,
    ComponentsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatExpansionModule,
    ReactiveFormsModule,
    TranslateModule
],
})
export class DescargasComponent implements OnInit, OnDestroy {
  destroy$ = new Subject<boolean>();
  select1: string = '0';
  select2: string = '0';
  select3: string = '0';
  select4: string = '0';

  displayedColumns: string[] = DISPLAYED_COLUMNS_KEY;

  // Inicializa con el mínimo deseado para el selector (por ejemplo 5)
  public tableInformation: IReportListTableInformation = {
    dataSourceTotals: [],
    pageSize: 10, // mínimo al cargar
    totalPages: 0,
    totalRegisters: 0,
    currentPage: 0,
  } as IReportListTableInformation;

  fechaFiltro = new FormGroup({
    inicio: new FormControl(null),
    fin: new FormControl(null),
  });
  totalRegistros: number = 0;

  public mensajeBuscarPorFechas: string = MENSAJE_BUSQUEDA_POR_FECHAS;
  public mensajeNoDataExists:string = ''
  public isLoadingReportList = false;
  public isFirstRequest = true;

  public isPoliticOrganization = false;

  private readonly formBuilder = inject(FormBuilder);
  form = this.formBuilder.group({
    tipoEleccion: [{ value: 0, disabled: false }],
    tipoReporte: [{ value: 0, disabled: false }],
  });

  listaReporte: TipoEleccion[] = [];
  listaEleccion: TipoEleccion[] = [];
  isContentReady: boolean = false;

  constructor(
    private readonly reporteApiService: ReporteApiService,
    private readonly jwtDecodeService: JwtDecodeService,
    private readonly resumenGeneralApiService: ResumenGeneralApiService,
    private readonly translate: TranslateService,
    private readonly loadingService: LoadingService,
    private readonly customDateAdapter: CustomDateAdapter
  ) {
    this.isPoliticOrganization = this.jwtDecodeService.isPoliticOrganization;
    this.mensajeNoDataExists = this.customDateAdapter.generarMensajeMisRepoprtes();
  }

  ngOnInit(): void {
    this.loadingService.show();
    this.isContentReady = false;
    setTimeout(() => {
      this.filtrar(); // primera carga con mínimo
      this.valuesChanges();
      this.listarOpciones();
      this.loadingService.hide();
      this.isContentReady = true;
    }, TIME_BETWWEN_MODULES);
  }

  ngOnDestroy(): void {
    this.destroy$.next(false);
  }

  valuesChanges(): void {
    this.form
      .get('tipoReporte')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (value) => {
          this.form.get('tipoReporte')?.setValue(value, { emitEvent: false });
          // reinicia a primera página manteniendo el pageSize actual
          this.tableInformation.currentPage = 0;
          this.filtrar();
        },
      });
    this.form
      .get('tipoEleccion')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (value) => {
          this.form.get('tipoEleccion')?.setValue(value, { emitEvent: false });
          this.form.get('tipoReporte')?.setValue(0, { emitEvent: false });
          // reinicia a primera página manteniendo el pageSize actual
          this.tableInformation.currentPage = 0;
          this.filtrar();
        },
      });
  }

  listarOpciones(){
    const idProcesoPrincipal = getEncryptStorageEleccionValue('ID_ELECCION_PRINCIPAL');

    let data: ListarEleccionesResumenGeneralInput = new ListarEleccionesResumenGeneralInput();
    data.activo = 1;
    data.idProceso = idProcesoPrincipal;
    data.tipoFiltro = EnumTipoFiltro.ELECCION;

    this.resumenGeneralApiService
    .listarElecciones(data)
    .pipe(take(1))
    .subscribe({
      next: (result) => {
        if (result.success) {
          this.listaReporte = LISTA_TIPO_REPORTE;
          this.listaEleccion = result.data;
        }
      },
    });
  }

  filtrar() {

    const data: ReporteListarInput = this.getFormData();

    // Siempre solicitar página 0 con el pageSize actual (mínimo por defecto)
    const pageIndex = 0;
    const pageSize = this.tableInformation.pageSize;

    //limpiar
    this.tableInformation.dataSourceTotals = [];
    this.tableInformation.totalRegisters = 0;

    this.isLoadingReportList = true;
    this.reporteApiService
      .listarReportes$(data, pageIndex, pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.isFirstRequest = false;
          this.isLoadingReportList = false;
          if (result.success) {
            this.tableInformation.dataSourceTotals = this.getFormattedDataSource(result.data?.content!);
            this.tableInformation.totalPages = result.data?.totalPaginas ?? 0;
            this.tableInformation.totalRegisters = result.data?.totalRegistros ?? 0;
            this.tableInformation.currentPage = result.data?.paginaActual ?? 0;
            // Importante: NO pisar el pageSize con content.length
            this.tableInformation.pageSize = pageSize;
          } else {
            console.error('listarReportes$ error');
          }
        },
      });
  }

  limpiar(){
    this.form.get('tipoReporte')?.setValue(0, { emitEvent: false });
    this.form.get('tipoEleccion')?.setValue(0, { emitEvent: false });
    // reinicia a primera página y conserva el pageSize actual (mínimo por defecto)
    this.tableInformation.currentPage = 0;
    this.filtrar();
  }

  getFormData() : ReporteListarInput{
    const {
      tipoReporte: reporte,
      tipoEleccion: eleccion,
    } = this.form.value as any;

    let data: ReporteListarInput = new ReporteListarInput();
    data.usuarioConsulta = 'usuario';
    if (reporte != 0) data.tipoReporte = Number(reporte);
    if (eleccion != 0) data.tipoEleccion = Number(eleccion);

    return data;
  }

  public getFormattedDataSource(
    responseData: IReportListData[]
  ): RLPeriodicElement[] {
    const sortedData = [...responseData].sort((a, b) => {
      return b.fechaConsulta - a.fechaConsulta;
    });
    return sortedData.map((item) => {
        return {
          fecha: dayjs(item.fechaConsulta).format('DD/MM/YYYY hh:mm a'),
          ambito: item.ambitoGeografico,
          porcentaje: item.porcentajeActasContabilizadas == '' ? '0%' : item.porcentajeActasContabilizadas + '%',
          tipo: item.tipoEleccion,
          tipoReporte: item.tipoReporte,
          continente: item.ubigeoNivel1,
          pais: item.ubigeoNivel2,
          estadon: item.ubigeoNivel3,
          local: item.localVotacion,
          estado: item.estado.toString(),
          repositorio: item.idArchivo,
          descripcion: item.estadoDescripcion,
        } as RLPeriodicElement;
      });
  }

  descargarDocumento(element: RLPeriodicElement): void {
    this.reporteApiService.descargarExcelDesdeRepositorio(element.repositorio)
      .subscribe(response => {
        // Extraer el nombre del archivo del header Content-Disposition
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `reporte_${getCurrentDateTime()}.zip`; // Nombre por defecto

        if (contentDisposition) {
          const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
          if (matches?.[1]) {
            filename = matches[1].replaceAll(/['"]/g, '').trim();
          }
        }

        // Crear el blob y descargarlo
        const blob = response.body as Blob;
        const a = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        a.href = objectUrl;
        a.download = filename; // Usa el nombre extraído del header
        a.click();
        URL.revokeObjectURL(objectUrl);
      });
  }

  public handlePageEvent(pageEvent: PageEvent) {
    const data: ReporteListarInput = this.getFormData();

    // Actualiza estado local con la selección del usuario
    this.tableInformation.currentPage = pageEvent.pageIndex;
    this.tableInformation.pageSize = pageEvent.pageSize;

    this.tableInformation.dataSourceTotals = [];
    this.isLoadingReportList = true;
    this.reporteApiService
      .listarReportes$(data, pageEvent.pageIndex, pageEvent.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isFirstRequest = false;
          this.isLoadingReportList = false;
          if (response.success) {
            this.tableInformation.dataSourceTotals = this.getFormattedDataSource(response.data?.content!);
            this.tableInformation.currentPage = response.data?.paginaActual ?? pageEvent.pageIndex;
            // Mantén el pageSize seleccionado por el usuario
            this.tableInformation.pageSize = pageEvent.pageSize;
          } else {
            console.error('listarReportes$ error');
          }
        },
      });
  }

  get rangeLabel(): string {
    if (!this.tableInformation) return '';
    const { currentPage, pageSize, totalRegisters } = this.tableInformation;

    const startIndex = currentPage * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRegisters);

    return `Mostrando ${startIndex + 1} – ${endIndex} de ${totalRegisters} registros`;
  }

  private readonly _bottomSheet = inject(MatBottomSheet);
  openpopupfiltroubigeo(): void {

    const popupData: FiltroUbigeoData = {
      tipoEleccion: this.form.get('tipoEleccion')?.value ?? ELECCION_DEFAULT,
      tipoReporte: this.form.get('tipoReporte')?.value ?? ELECCION_DEFAULT,
      mostrarReporte: true
    };

    const ref = this._bottomSheet.open(PopupFiltroUbigeoComponent, {
      panelClass: 'menu-movil',
      data: popupData
    });

    ref.afterDismissed().subscribe((valorSeleccionado) => {
      if (!valorSeleccionado) return;
      valorSeleccionado.tipoEleccion != null &&
        this.form.get('tipoEleccion')?.setValue(valorSeleccionado.tipoEleccion, { emitEvent: false });

      valorSeleccionado.tipoReporte != null &&
        this.form.get('tipoReporte')?.setValue(valorSeleccionado.tipoReporte, { emitEvent: false });

      this.filtrar();
    });
  }
}
