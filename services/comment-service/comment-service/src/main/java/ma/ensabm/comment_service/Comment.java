package ma.ensabm.comment_service;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
@Data
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String incidentId;
    private String auteurId;

    @Column(length = 1000)
    private String contenu;

    private LocalDateTime dateCreation = LocalDateTime.now();
}