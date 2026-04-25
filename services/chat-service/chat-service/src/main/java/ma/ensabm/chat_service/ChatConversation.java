package ma.ensabm.chat_service;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_conversations")
@Data
public class ChatConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String utilisateurId;
    private LocalDateTime dateCreation = LocalDateTime.now();
    @Enumerated(EnumType.STRING)
    private Statut statut = Statut.EN_COURS;
    private String problemeResume;

    public enum Statut {
        EN_COURS, RESOLU, INCIDENT_CREE
    }
}