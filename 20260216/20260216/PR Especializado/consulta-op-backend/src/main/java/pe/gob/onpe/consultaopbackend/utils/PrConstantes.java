package pe.gob.onpe.consultaopbackend.utils;

import java.util.List;

public class PrConstantes {

    
    private PrConstantes() {
        throw new IllegalStateException("PrConstantes class");
    }

    public static final Integer LENGTH_BEARER = 7;

    public static final String AUTHORIZATION_HEADER = "Authorization";

    public static final String HEADER_STRING = "Authorization";
    public static final String BEARER_TOKEN_PREFIX = "Bearer ";
    public static final String VERSION_API = "/v1";

    public static final String USER_NUMERO_DOCUMENTO = "dato4";
    public static final String USER_ID = "sub";
    protected  static final String[] APIS_LIBRES = new String[] {
            "/health",
            "/actas",
            "/actas/",
            "/actas/observadas",
            "/actas/buscar/mesa",
            "/actas/{id}",
            "/actas/{id}/agrupacion/{idAgru}/candidatos",
            "/actas/file",
            "/archivo",
            "/archivo/file/base64/",
            "/archivo/file/mock/",
            "/archivo/validar-servicio-fileserver",
            "/distrito-electoral/distritos",
            "/mesa/totales",
            "/padron/mesa",
            "/padron/mesa/{dni}",
            "/proceso/",
            "/proceso/proceso-electoral-activo",
            "/proceso/{id}/elecciones",
            "/proceso/tipo-ambito-por-acronimo/",
            "/proceso/{id-proceso}/tipo-ambito/",
            "/resumen-general/totales",
            "/resumen-general/participantes",
            "/resumen-general/mapa-calor",
            "/resumen-general/mapa-calor-observadas",
            "/resumen-general/elecciones",
            "/trama-sce/recibir",
            "/ubigeos/departamentos",
            "/ubigeos/provincias",
            "/ubigeos/distritos",
            "/ubigeos/locales",
            "/ubigeos/departamentos/all",
            "/importar-paginado-ws",
            "/maeimportar/validar-servicio-basedatos",
            "/api/auth/login",
            "/api/auth/refreshtoken",
            "/api/auth/restablecer-contrasenia",
            "/api/auth/actualizar-contrasenia",
            "/api/auth/cargar-accesosg",
            PrConstantes.VERSION_API + "/api/usuario/login",
            PrConstantes.VERSION_API + "/api/usuario/loginsc",
            PrConstantes.VERSION_API + "/api/recurso/apigoogle",
            PrConstantes.VERSION_API + "/api/auth/login",
            PrConstantes.VERSION_API + "/api/apigoogle",
            "/recurso/apigoogle",
            "/reporteProgramado/procesar/",
            "/reporteProgramado/procesar/{idReporte}",
            "/procesamientoActas/procesar/",
            "/procesamientoActas/procesar/{idConfiguracion}",
            "/procesamientoActas/descargarZip",
            "/procesamientoActas/eliminarCarpetaDescargaActas"


    };

    protected static final String[] URL_WEB_LIBRES = new String[] {
            "/swagger-ui",
            "/swagger-ui.html",
            "/swagger-ui/swagger-ui.css",
            "/swagger-ui/index.css",
            "/swagger-ui/swagger-ui-bundle.js",
            "/swagger-ui/swagger-initializer.js",
            "/swagger-ui/swagger-ui-standalone-preset.js",
            "/swagger-ui/favicon-32x32.png",
            "/swagger-ui/favicon-16x16.png",
            "/v2/api-docs/**",
            "/v3/api-docs/**",
            "/v3/api-docs",
            "/v3/api-docs/swagger-config",
            "/swagger-resources/**",
            "/swagger-ui/**",
            "/swagger-resources/configuration/security",
            "/swagger-resources/configuration/ui",
            "/swagger-ui/index.html**", "/webjars/**", "/actuator/health",
            "/webjars",
            "/swagger-resources",
            "/configuration/ui", "/swagger-resources/**", "/configuration/security", "/swagger-ui.html","/swagger-ui/index.html",
            "/webjars/**" };


    public static List<String> getApisLibres() {
        return List.of(APIS_LIBRES);
    }
    public static String[] getApisLibresArray() {
        return APIS_LIBRES;
    }


    public static List<String> getUrlWebLibres() {
        return List.of(URL_WEB_LIBRES);
    }
    public static String[] getUrlWebLibresArray() {
        return URL_WEB_LIBRES;
    }

    
}
