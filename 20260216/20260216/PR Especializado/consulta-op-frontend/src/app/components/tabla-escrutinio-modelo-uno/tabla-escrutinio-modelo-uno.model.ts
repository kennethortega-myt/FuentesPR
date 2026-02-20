import { TablaEscrutinioBase } from '../../interfaces/output/base.model';

export class TablaEscrutinioModeloUno extends TablaEscrutinioBase {
  candidato?: CandidatoModeloUno[];
  porcentajeBarra?: number;
}

export class CandidatoModeloUno {
  apellidoMaterno: string = '';
  apellidoPaterno: string = '';
  nombres: string = '';
  cdocumentoIdentidad: string = '';
}
