package ma.ensabm.incident_service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class IncidentController {

    private final IncidentRepository incidentRepository;

    @GetMapping
    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Incident> getIncident(@PathVariable String id) {
        return incidentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Incident createIncident(@RequestBody Incident incident) {
        incident.setDateCreation(LocalDateTime.now());
        incident.setStatut(Incident.Statut.NOUVEAU);
        return incidentRepository.save(incident);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Incident> updateIncident(@PathVariable String id,
                                                   @RequestBody Incident updated) {
        return incidentRepository.findById(id).map(incident -> {
            incident.setTitre(updated.getTitre());
            incident.setDescription(updated.getDescription());
            incident.setStatut(updated.getStatut());
            incident.setPriorite(updated.getPriorite());
            incident.setTechnicienId(updated.getTechnicienId());
            incident.setDateModification(LocalDateTime.now());
            return ResponseEntity.ok(incidentRepository.save(incident));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIncident(@PathVariable String id) {
        incidentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<Incident> changerStatut(@PathVariable String id,
                                                  @RequestParam Incident.Statut statut) {
        return incidentRepository.findById(id).map(incident -> {
            incident.setStatut(statut);
            incident.setDateModification(LocalDateTime.now());
            return ResponseEntity.ok(incidentRepository.save(incident));
        }).orElse(ResponseEntity.notFound().build());
    }
}