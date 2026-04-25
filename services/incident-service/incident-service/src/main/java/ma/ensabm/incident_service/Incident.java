package ma.ensabm.incident_service;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "incidents")
@Data
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String titre;
    private String description;

    @Enumerated(EnumType.STRING)
    private Statut statut = Statut.NOUVEAU;

    @Enumerated(EnumType.STRING)
    private Priorite priorite = Priorite.MOYENNE;

    private String createurId;
    private String technicienId;

    private LocalDateTime dateCreation = LocalDateTime.now();
    private LocalDateTime dateModification;

    public enum Statut {
        NOUVEAU, ASSIGNE, EN_COURS, RESOLU, FERME
    }

    public enum Priorite {
        BASSE, MOYENNE, HAUTE, CRITIQUE
    }
}