package pe.gob.onpe.consultaopbackend.model.bd.repository.secondary;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import pe.gob.onpe.consultaopbackend.model.bd.documents.secondary.TabReporte;

import java.util.List;
import java.util.Optional;

public interface TabReporteRepository extends MongoRepository<TabReporte, String> {
	List<TabReporte> findByEstadoInAndFiltro(List<Integer> estado, String filtro );

	Page<TabReporte> findAllByCodigoUsuarioOrderByFechaCreacionDesc(String usuario, Pageable pageable);
	Page<TabReporte> findAllByCodigoUsuarioAndTipoEleccionOrderByFechaCreacionDesc(String usuario,Integer tipoEleccion, Pageable pageable);
	Page<TabReporte> findAllByCodigoUsuarioAndTipoReporteOrderByFechaCreacionDesc(String usuario,Integer tipoReporte, Pageable pageable);
	Page<TabReporte> findAllByCodigoUsuarioAndTipoEleccionAndTipoReporteOrderByFechaCreacionDesc(String usuario,Integer tipoEleccion,Integer tipoReporte, Pageable pageable);
    @Query("{ 'c_codigo': ?0, 'c_filtro_value': { $regex: ?1 } }")
    Page<TabReporte> findByCodigoUsuarioAndTipoEleccionInFiltroValoresOrderByFechaCreacionDesc(
            String codigoUsuario, String tipoEleccionRegex, Pageable pageable);

    Optional<TabReporte> findFirstByTipoEleccionAndTipoReporte(Integer tipoEleccion, Integer tipoReporte);
}
