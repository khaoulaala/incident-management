package ma.ensabm.chat_service;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
@Data
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String conversationId;
    @Enumerated(EnumType.STRING)
    private Expediteur expediteur;
    @Column(length = 2000)
    private String message;
    private LocalDateTime timestamp = LocalDateTime.now();

    public enum Expediteur {
        USER, BOT
    }
}