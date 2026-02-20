package pe.gob.onpe.consultaopcron.model.bd.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;
import pe.gob.onpe.consultaopcron.model.bd.service.ProcesamientoActasService;
import pe.gob.onpe.consultaopcron.model.dto.reportecron.ReporteCronResponse;

@Service
@Slf4j
public class ProcesamientoActasServiceImpl implements ProcesamientoActasService {

    private final RestTemplate restTemplate;

    @Value("${cop.backend.url}")
    private String urlBackend;

    public ProcesamientoActasServiceImpl(@Qualifier("servicioExterno") RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @Override
    public void enviarPeticionProcesarActas(String idConfiguracion) {

        try {

            String url = urlBackend + "/procesamientoActas/procesar/{idConfiguracion}";

            ResponseEntity<ReporteCronResponse> responseService = restTemplate.getForEntity(
                    url,
                    ReporteCronResponse.class,
                    idConfiguracion);

            if (responseService.getStatusCode() == HttpStatus.OK) {
                log.info("Procesamiento de actas exitoso para ID: {}", idConfiguracion);
            } else {
                log.error("Ocurrió un error, verificar response: {}", responseService);
            }

        } catch (HttpClientErrorException e) {
            log.error("Error de cliente al procesar actas: {}", e.getMessage());

        } catch (HttpServerErrorException e) {
            log.error("Error de servidor al procesar actas: {}", e.getMessage());

        } catch (Exception e) {
            log.error("Error inesperado al procesar actas", e);
        }
    }
}
