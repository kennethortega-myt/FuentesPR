import { environment } from '../../environments/environment';
import { ActaOptionFilter, MainOptionFilter } from '../interfaces/input/acta/acta-filter.interface';

export const MULTIPLIER_HOT_MAP = 1;
export const MULTIPLIER_PERCENTAGE_VALID_VOTES = 10;
export const INITIAL_COLOR_PERCENTAGE_0 = '#DFE5EB';
export const FINAL_COLOR_PERCENTAGE_100 = '#295789';
export const MENSAJE_ORIGINAL = 'Primero, seleccione el tipo de elección. Luego, elija la ubicación que desea consultar. Por último, si lo prefiere, puede generar un reporte con el filtro aplicado.';
export const PAGINA_INICIAL = 0;
export const TAMANIO_PAGINA = 10;
export const TAMANIO_PAGINA_ACTAS_OBS = 8;
export const REPORTE_GENERALES = 1;
export const REPORTE_OBSERVADAS = 2;
export const VALOR_TODOS = 0;

export const LISTA_TIPO_REPORTE = [{
  text: 'ACTAS CONTABILIZADAS',
  value: REPORTE_GENERALES
}, {
  text: 'ACTAS CONTABILIZADAS - JEE',
  value: REPORTE_OBSERVADAS
}];
export const VALOR_PONDERADO = 1.05;
export const LENGTH_ESCALAS = 4;// [0,1,2,3,4]
export const MENSAJE_BUSQUEDA_POR_FECHAS = 'Selecciona el rango de fechas para poder mostrar la información que buscas';
export const MENSAJE_NO_DATA_PARA_FECHAS = 'No hay información para el rango de fechas seleccionado';
export const MENSAJE_NO_DATA_EXISTS = 'No se encontraron registros con el filtro seleccionado';
export const environmentApíUrl = environment.apiUrl;
export const imageUrlToDownload = environment.apiUrl + '/actas/file?id=';
export const reporterUrlToDownload = environment.apiUrl + '/reportes/file?id=';
export const MENSAJE_ACTAS_OBSERVADAS_SIN_RESULTADOS = 'De acuerdo a la actualización del {FECHA_HORA}, no se cuenta con actas observadas en el criterio de búsqueda seleccionado.';

export const ACTA_CODIGO_ESTADO_DESC: any = {
  PENDIENTE: "Pendiente",
  CONTABILIZADA: "Contabilizada",
  OBSERVADA: "Observada",
  PARA_ENVIO_JEE: "Para envío al JEE",
};

export const MAIN_OPTIONS_ACTAS_FILTER: MainOptionFilter[] = [
  { value: 0, text: "TODOS" },
  { value: 2, text: ACTA_CODIGO_ESTADO_DESC.PARA_ENVIO_JEE },
  { value: 1, text: ACTA_CODIGO_ESTADO_DESC.CONTABILIZADA },
];

export const ACTAS_OPTIONS_V: ActaOptionFilter[] = [
  {  id: "observadas", value: "H", text: "Actas observadas", children: [
    { id: "observadas_sin_datos", value: "S", text: "Sin datos" },
    { id: "observadas_incompleta", value: "C", text: "Incompleta" },
    { id: "observadas_error_material", value: "E, M, V", text: "Error aritmético" },
    { id: "observadas_ilegibilidad", value: "L, G, P", text: "Ilegibilidad" },
    { id: "observadas_sin_firmas", value: "F", text: "Sin firmas" },
  ]},
  {  id: "impugnadas", value: "I", text: "Acta con votos impugnados" },
  {  id: "nulidad", value: "N", text: "Acta con solicitud de nulidad" },
  {  id: "extraviadas", value: "X", text: "Acta extraviada" },
  {  id: "siniestradas", value: "Y", text: "Acta siniestrada" },  
  {  id: "observadas_dos_o_mas", value: "2MAS, H, S, C, E, M, V, L, G, P, F, I, N, X, Y", text: "Dos o más observaciones" },
];

export const TIME_BETWWEN_MODULES = 225;
export const ID_ELECCION_PRINCIPAL = 'ID_ELECCION_PRINCIPAL'