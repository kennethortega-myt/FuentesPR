import { Component, AfterViewInit, OnInit, ViewChild } from '@angular/core';
import { FiltroComponent } from '../../../components/filtro/filtro.component';
import { MENSAJE_ORIGINAL } from '../../../helpers/constantes';
import { FiltroModel } from '../../../interfaces/filtro.model';
import { ResultadoBehaviorService } from '../../../services/resultado.behavior.service';
import { ResultadoComponent } from './resultado/resultado.component';
import { ComponentsModule } from '../../../components/components.module';
import { NgIf } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FiltroInfoComponent } from '../../../components/filtro-info/filtro-info.component';

export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}

@Component({
  selector: 'app-tabla',
  templateUrl: './tabla.component.html',
  imports: [
    ComponentsModule, 
    NgIf, 
    ResultadoComponent, 
    TranslateModule,
    FiltroInfoComponent
  ],
  standalone: true,
})
export class TablaComponent implements AfterViewInit, OnInit {
  constructor(
    private resultadoBehaviorService: ResultadoBehaviorService,
    private translate: TranslateService,
  ) {}

  displayedColumns: string[] = ['position', 'name', 'weight', 'symbol'];

  mensaje: string = MENSAJE_ORIGINAL;
  filtroModel?: FiltroModel;

  isContentReady: boolean = false;

  @ViewChild(ResultadoComponent) resultadoComponent?: ResultadoComponent;
  @ViewChild(FiltroComponent) filtroComponent?: FiltroComponent;

  ngOnInit(): void {
    this.isContentReady = true;
  }

  ngAfterViewInit(): void {}

  mostrarMensaje(value: string) {
    this.mensaje = value;
  }

  filtrar(data: FiltroModel) {
    this.filtroModel = data;
    this.resultadoComponent?.filtrar(data);
    this.resultadoComponent?.form.get('estadoActa')?.setValue('', { emitEvent: false });
  }
  
  cambiosFiltroDinamicos(data: FiltroModel) {
    this.mensaje = '';
    this.filtroModel = data;
    this.resultadoBehaviorService.ejecutarFiltrar(data);
  }

  limpiar({ filtro, absolute }: { filtro: FiltroModel; absolute: boolean }): void {
    this.mensaje = absolute ? MENSAJE_ORIGINAL : '';

    Object.assign(filtro, {
      nombreUbigeoNivel01: '',
      nombreUbigeoNivel02: '',
      nombreUbigeoNivel03: '',
      nombreAmbitoGeografico: 'TODOS',
      idDistritoElectoral: 30,
    });

    this.resultadoComponent?.limpiar({ filtro, absolute });
  }
}