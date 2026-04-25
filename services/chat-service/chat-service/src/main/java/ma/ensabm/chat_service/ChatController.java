package ma.ensabm.chat_service;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatConversationRepository conversationRepo;
    private final ChatMessageRepository messageRepo;

    @PostMapping("/start")
    public ChatConversation startConversation(@RequestBody Map<String, String> body) {
        ChatConversation conv = new ChatConversation();
        conv.setUtilisateurId(body.getOrDefault("utilisateurId", "anonymous"));
        conv.setProblemeResume(body.getOrDefault("probleme", ""));
        return conversationRepo.save(conv);
    }

    @PostMapping("/{conversationId}/message")
    public ChatMessage sendMessage(@PathVariable String conversationId,
                                   @RequestBody Map<String, String> body) {
        ChatMessage msg = new ChatMessage();
        msg.setConversationId(conversationId);
        msg.setMessage(body.get("message"));
        msg.setExpediteur(ChatMessage.Expediteur.USER);
        messageRepo.save(msg);

        ChatMessage botResponse = new ChatMessage();
        botResponse.setConversationId(conversationId);
        botResponse.setExpediteur(ChatMessage.Expediteur.BOT);
        botResponse.setMessage(genererReponseBot(body.get("message")));
        return messageRepo.save(botResponse);
    }

    @GetMapping("/{conversationId}/messages")
    public List<ChatMessage> getMessages(@PathVariable String conversationId) {
        return messageRepo.findByConversationIdOrderByTimestamp(conversationId);
    }

    private String genererReponseBot(String message) {
        if (message == null) return "Bonjour ! Decrivez votre probleme.";
        String m = message.toLowerCase();
        if (m.contains("imprimante")) return "Pour l imprimante : 1) Verifiez les cables 2) Redemarrez le spooler 3) Reinstallez les pilotes. Cela a resolu le probleme ?";
        if (m.contains("internet") || m.contains("reseau")) return "Pour le reseau : 1) Redemarrez le routeur 2) Verifiez le cable ethernet 3) Contactez IT. Cela a resolu le probleme ?";
        if (m.contains("oui") || m.contains("resolu") || m.contains("merci")) return "Excellent ! Je marque cette conversation comme resolue. Bonne journee !";
        if (m.contains("non") || m.contains("fonctionne pas")) return "Je vais creer un incident pour vous. Un technicien vous contactera dans les 2 heures.";
        return "Je comprends votre probleme. Pouvez-vous me donner plus de details ? Depuis quand ? Sur quel appareil ?";
    }
}