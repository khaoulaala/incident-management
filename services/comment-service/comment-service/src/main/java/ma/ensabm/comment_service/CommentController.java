package ma.ensabm.comment_service;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentRepository commentRepository;

    @GetMapping
    public List<Comment> getAll() {
        return commentRepository.findAll();
    }

    @GetMapping("/incident/{incidentId}")
    public List<Comment> getByIncident(@PathVariable String incidentId) {
        return commentRepository.findByIncidentId(incidentId);
    }

    @PostMapping
    public Comment create(@RequestBody Comment comment) {
        comment.setDateCreation(LocalDateTime.now());
        return commentRepository.save(comment);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        commentRepository.deleteById(id);
    }
}