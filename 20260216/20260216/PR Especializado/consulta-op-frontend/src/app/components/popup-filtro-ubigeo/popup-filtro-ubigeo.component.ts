import { Component, Inject, inject, OnDestroy, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatFormFieldModule} from '@angular/material/form-field';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { TipoEleccion } from '../../interfaces/output/tipo-eleccion.model';
import { getEncryptStorageEleccionValue } from '../../helpers/encrypt-storage-eleccion';
import { ListarEleccionesResumenGeneralInput } from '../../interfaces/input/resumen-general/listar-elecciones-resumen-general-input';
import { ResumenGeneralApiService } from '../../services/resumen-general-api.service';
import { ELECCION_DEFAULT, EnumTipoFiltro } from '../../helpers/enums';
import { Subject, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ID_ELECCION_PRINCIPAL, LISTA_TIPO_REPORTE } from '../../helpers/constantes';
import { FiltroUbigeoData, PopupFiltroUbigeoForm } from '../../interfaces/output/filtro/eleccion.model';

@Component({
  selector: 'app-popup-filtro-ubigeo',
  imports: [
  MatFormFieldModule,
  MatSelectModule,
  MatInputModule,
  ReactiveFormsModule,
  TranslateModule,
  CommonModule],
  templateUrl: './popup-filtro-ubigeo.component.html',
})
export class PopupFiltroUbigeoComponent implements OnInit, OnDestroy{

  listaEleccion: TipoEleccion[] = [];
  listaReporte: TipoEleccion[] = [];
  
  private formBuilder = inject(FormBuilder);
  form: FormGroup<PopupFiltroUbigeoForm> = this.formBuilder.nonNullable.group({
    tipoEleccion: ELECCION_DEFAULT,
    tipoReporte: ELECCION_DEFAULT,
  });

  private destroy$ = new Subject<void>();

  constructor(
      @Inject(MAT_BOTTOM_SHEET_DATA) public data: FiltroUbigeoData,
      private bottomSheetRef: MatBottomSheetRef<PopupFiltroUbigeoComponent>,
      private resumenGeneralApiService: ResumenGeneralApiService) {}

  cerrarmenu(): void {
    this.bottomSheetRef.dismiss(); // 🔹 cierra el Bottom Sheet
  }

  ngOnInit(): void {
    this.listarElecciones();
    this.inicializarFormulario();
    if(this.data.mostrarReporte){
      this.listaReporte = LISTA_TIPO_REPORTE;
    }
  }

  private inicializarFormulario(): void {
    if (this.data.tipoEleccion !== undefined) {
      this.form.controls.tipoEleccion.setValue(this.data.tipoEleccion);
    }
    
    if (this.data.mostrarReporte && this.data.tipoReporte !== undefined) {
      this.form.controls.tipoReporte.setValue(this.data.tipoReporte);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  cerrarConDatos(): void {
    const valorTipoEleccion = this.form.controls.tipoEleccion.value;
    
    let result: FiltroUbigeoData;

    if (this.data.mostrarReporte) {
      const valorTipoReporte = this.form.controls.tipoReporte.value;
      result = {
        tipoEleccion: valorTipoEleccion,
        tipoReporte: valorTipoReporte,
      };
    } else {
      result = {
        tipoEleccion: valorTipoEleccion,
      };
    }

    this.bottomSheetRef.dismiss(result);
  }

  listarElecciones(): void {
    const idProcesoPrincipal = getEncryptStorageEleccionValue(ID_ELECCION_PRINCIPAL);

    let data: ListarEleccionesResumenGeneralInput =
      new ListarEleccionesResumenGeneralInput();
    data.activo = 1;
    data.idProceso = idProcesoPrincipal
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

  
}
