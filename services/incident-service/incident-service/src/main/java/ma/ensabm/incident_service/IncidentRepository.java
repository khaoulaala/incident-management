package ma.ensabm.incident_service;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncidentRepository extends JpaRepository<Incident, String> {
    List<Incident> findByStatut(Incident.Statut statut);
    List<Incident> findByCreateurId(String createurId);
    List<Incident> findByTechnicienId(String technicienId);
}