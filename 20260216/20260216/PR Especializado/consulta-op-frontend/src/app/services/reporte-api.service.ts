import { Injectable } from '@angular/core';
import { catchError, map, Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { FrontendResponse, GenericResponse } from './common/response.common';
import { RequestsService } from './common/request.service';
import { catchErrorHandler$ } from './common/request-error-handler';
import { ReporteListarInput } from '../interfaces/input/reporte/reporte-listar-input';
import { reporterUrlToDownload } from '../helpers/constantes';

export type ReportDescriptionType = 'Terminado' | 'En Proceso';

export interface IReportListData {
  ambitoGeografico: string;
  estado: number;
  estadoDescripcion: ReportDescriptionType;
  fechaConsulta: number;
  porcentajeActasContabilizadas: string;
  idArchivo: string;
  localVotacion: string;
  tipoEleccion: string;
  tipoReporte: string;
  ubigeoNivel1: string;
  ubigeoNivel2: string;
  ubigeoNivel3: string;
}
export interface IReportListDataContent {
  content: IReportListData[];
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
}
export interface IReportListResponse extends GenericResponse {
  data: IReportListDataContent;
}

export interface IReporteFileDTO {
  archivo: any; // Base64
  nombreArchivo: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReporteApiService {
  private readonly baseUrl = environment.apiUrl;
  private readonly path = environment.pathActa;
  private readonly urls = {
    reportList: this.baseUrl + '/reportes/listar',
    reportListAutomaticos: this.baseUrl + '/reportes/automatico',
  };

  constructor(private readonly http: HttpClient, private readonly request: RequestsService) {}

  listarReportes$(
    params: ReporteListarInput,
    pagina: number = 0,
    tamanio: number = 10
  ): Observable<FrontendResponse<IReportListDataContent>> {
    return this.request
      .post<IReportListResponse>(
        this.urls.reportList, params, undefined, { pagina, tamanio, }
      )
      .pipe(
        map((response) => {
          return {
            success: response.body!.success,
            data: response.body!.data,
          } as FrontendResponse<IReportListDataContent>;
        }),
        catchError(catchErrorHandler$)
      );
  }

  listarReportesAutomaticos$(
    params: ReporteListarInput,
    pagina: number = 0,
    tamanio: number = 10
  ): Observable<FrontendResponse<IReportListDataContent>> {
    return this.request
      .post<IReportListResponse>(
        this.urls.reportListAutomaticos, params, undefined, { pagina, tamanio }
      )
      .pipe(
        map((response) => {
          return {
            success: response.body!.success,
            data: response.body!.data,
          } as FrontendResponse<IReportListDataContent>;
        }),
        catchError(catchErrorHandler$)
      );
  }

  descargarExcelDesdeRepositorio(repositorio: string): Observable<HttpResponse<Blob>> {
    const url = reporterUrlToDownload + repositorio;
    return this.http.get(url, {
      responseType: 'blob',
      observe: 'response'
    });
  }

}
