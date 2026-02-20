import {
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  IConfigRequestParams,
  IPeriodoItem,
  LISTA_DE_HORAS_DE_INICIO,
  PERIODO_EN_TIEMPO,
  PERIODO_IN_TIME,
} from './configurar-reportes.interfaces';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import dayjs from 'dayjs';
import { Subscription, take } from 'rxjs';
import { ResumenGeneralApiService } from '../../../../services/resumen-general-api.service';
import { SettingReportService } from '../../../../services/setting-report.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatOptionModule } from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MY_DATE_FORMATS } from '../../../../helpers/datetime-helper.common';
import { TipoEleccion } from '../../../../interfaces/output/tipo-eleccion.model';
import { ListarEleccionesResumenGeneralInput } from '../../../../interfaces/input/resumen-general/listar-elecciones-resumen-general-input';
import { getEncryptStorageEleccionValue } from '../../../../helpers/encrypt-storage-eleccion';
import { EnumTipoFiltro } from '../../../../helpers/enums';
import { TranslateModule } from '@ngx-translate/core';
import { DialogService } from '../../../../services/dialog.service';
import { LoadingService } from '../../../../components/loading/loading.service';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);
@Component({
  selector: 'app-configurar-reportes',
  templateUrl: './configurar-reportes.component.html',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatSelectModule,
    MatTooltipModule,
    MatDatepickerModule,
    TranslateModule
  ],
  standalone: true,
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }
  ],
  styles: [`
    .form-group {
      position: relative;
    }
    .error-eleccion {
      color: #DF0A14;
      font-size: 11px;
      position: absolute;
      bottom: -12px;
      margin-bottom: 8px;
      left: 0;
      display: block;
    }
  `]
})
export class ConfigurarReportesComponent implements OnInit, OnDestroy {
  private readonly dialogService = inject(DialogService);

  // Solo períodos de tiempo
  public listaDePeriodos: IPeriodoItem[] = PERIODO_EN_TIEMPO;
  public listaDeHorasDeInicios = LISTA_DE_HORAS_DE_INICIO;
  listaEleccion: TipoEleccion[] = [];
  fechaProceso?: Date;
  private readonly formBuilder = inject(FormBuilder);

  public form = this.formBuilder.group({
    tipoDeEleccion: new FormControl<number | null>(null, [Validators.required]),
    fechaDeInicioDeGeneracion: new FormControl<Date | null>(null, [Validators.required]),
    periodoDeGeneracion: new FormControl<number | null>(null, [Validators.required]),
    horaDeInicio: new FormControl<string | null>(null, [Validators.required]),
  });

  private readonly subscriptions: Subscription[] = [];
  private readonly reportConfigId?: string;
  public minDate = new Date();
  public maxDate = new Date();

  constructor(
    public dialog: MatDialog,
    private readonly resumenGeneralApiService: ResumenGeneralApiService,
    private readonly settingReportService: SettingReportService,
    private readonly loadingService: LoadingService,
  ) { }

  ngOnInit(): void {
    this.loadProcesoActivo();
    this.listarOpciones();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((elem) => elem.unsubscribe());
  }

  listarOpciones() {
    const idProcesoPrincipal = getEncryptStorageEleccionValue('ID_ELECCION_PRINCIPAL');

    let data: ListarEleccionesResumenGeneralInput = new ListarEleccionesResumenGeneralInput();
    data.activo = 1;
    data.idProceso = idProcesoPrincipal;
    data.tipoFiltro = EnumTipoFiltro.ELECCION;

    this.resumenGeneralApiService
      .listarEleccionesParaConfigurarReporte(data)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          if (result.success) {
            this.listaEleccion = result.data;
          }
        },
      });
  }

  private alertSuccess(): void {
    this.loadingService.hide();
    this.dialogService.mostrarMensajeExitoConCallback(
      `Registro exitoso`,
      () => {
        this.dialogService.cerrarUltimoDialog();
      }
    );
  }

  public guardarConfiguracion() {
    const fechaSeleccionada = this.fechaDeInicioDeGeneracionCtrl.value;
    const horaSeleccionada = this.horaDeInicioCtrl.value;

    if (fechaSeleccionada && horaSeleccionada && this.fechaProceso) {
      const fechaHoraCombinada = dayjs(fechaSeleccionada)
        .hour(dayjs(horaSeleccionada, 'hh:mm A').hour())
        .minute(dayjs(horaSeleccionada, 'hh:mm A').minute())
        .second(0);

      // Forzamos 17:00:00 para la fecha del proceso para evitar colisiones de milisegundos
      const fechaHoraProceso = dayjs(this.fechaProceso)
        .set('hour', 17)
        .set('minute', 0)
        .set('second', 0)
        .set('millisecond', 0);

      if (fechaHoraCombinada.isBefore(fechaHoraProceso)) {
        this.dialogService.mostrarMensajeAdvertencia(
          `La fecha y la hora de la configuración no puede ser antes del ${dayjs(this.fechaProceso).format('DD/MM/YYYY hh:mm A')}.`
        );
        return;
      }
    }

    this.dialogService.mostrarMensajeConfirmacion(`¿Está seguro de realizar la operación?`).subscribe({
      next: (result) => {
        if (result) {
          const currentElection = this.listaEleccion.find(
            (ele) => ele.value == this.tipoDeEleccionCtrl.value
          );

          const params = {
            eleccion: currentElection?.text,
            eleccionId: currentElection?.value,
            fechaInicio: this.getStringDateFromNumberDate(
              this.fechaDeInicioDeGeneracionCtrl.value!
            ),
            horaInicio: this.convertirA24Horas(this.horaDeInicioCtrl.value),
            tipoReporte: 1,
            tipoGeneracionReporte: PERIODO_IN_TIME, // Siempre por tiempo
            tipoGeneracionReporteVal: this.periodoDeGeneracionCtrl.value,
          } as IConfigRequestParams;

          if (this.reportConfigId) {
            params.id = this.reportConfigId;
            this.settingReportService
              .updateReportConfiguration$(params)
              .pipe(take(1))
              .subscribe((response) => {
                if (response.success) {
                  this.listarOpciones();

                  this.form.reset();

                  this.alertSuccess();
                } else {
                  console.error('guardarConfiguracion updateReportConfiguration error');
                }
              });
          } else {
            this.settingReportService
              .saveReportConfiguration$(params)
              .pipe(take(1))
              .subscribe((response) => {
                this.loadingService.hide();
                if (response.success) {
                  this.listarOpciones();

                  this.form.reset();

                  this.alertSuccess();
                } else {
                  console.error('guardarConfiguracion saveReportConfiguration error');
                }
              });
          }
        }
      },
      error: (err) => {
        console.error('Error en confirmación:', err)
        this.dialogService.cerrarUltimoDialog();
      },
    });
  }

  public get isValidForm(): boolean {
    return this.form.valid && this.listaEleccion.length > 0;
  }

  // MÉTODOS PRIVADOS

  private loadProcesoActivo() {
    this.resumenGeneralApiService
      .getProcesoElectoralActivo$()
      .pipe(take(1))
      .subscribe((response) => {
        if (response.success) {
          const initialDateNumber = response.data?.fechaConvocatoria!;

          const initialDate = dayjs(initialDateNumber).toDate();

          this.minDate = initialDate;
          this.fechaProceso = initialDate;
          this.maxDate = dayjs(initialDateNumber).add(2, 'month').toDate();

        } else {
          console.error('loadProcesoActivo error');
        }
      });
  }

  private convertirA24Horas(hora12h: any): string {
    if (!hora12h) return '';
    return dayjs(hora12h, 'hh:mm A').format('HH:mm:ss');
  }

  private disableFechaDeInicio() {
    this.fechaDeInicioDeGeneracionCtrl.disable();
  }

  private getNumberDateFromStringDate(date: string): Date {
    return dayjs(date).toDate();
  }

  private getStringDateFromNumberDate(date: Date): string {
    return dayjs(date).format('YYYY-MM-DD');
  }

  // GET CONTROLES

  private get tipoDeEleccionCtrl() {
    return this.form.controls.tipoDeEleccion;
  }

  private get fechaDeInicioDeGeneracionCtrl() {
    return this.form.controls.fechaDeInicioDeGeneracion;
  }

  private get periodoDeGeneracionCtrl() {
    return this.form.controls.periodoDeGeneracion;
  }

  private get horaDeInicioCtrl() {
    return this.form.controls.horaDeInicio;
  }
}
