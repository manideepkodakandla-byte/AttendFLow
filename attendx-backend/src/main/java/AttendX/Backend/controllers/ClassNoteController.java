package AttendX.Backend.controllers;

import AttendX.Backend.models.ClassNote;
import AttendX.Backend.repositories.ClassNoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Optional;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "*") // Allows React to connect
public class ClassNoteController {

    @Autowired
    private ClassNoteRepository noteRepository;

    @GetMapping("/{date}")
    public ClassNote getNoteByDate(@PathVariable String date) {
        LocalDate parsedDate = LocalDate.parse(date);
        return noteRepository.findByDate(parsedDate).orElse(null);
    }

    @PostMapping
    public ClassNote saveNote(@RequestBody ClassNote note) {
        // If a note exists for this date, update it. Otherwise, create new.
        Optional<ClassNote> existing = noteRepository.findByDate(note.getDate());
        if (existing.isPresent()) {
            ClassNote updated = existing.get();
            updated.setNoteText(note.getNoteText());
            return noteRepository.save(updated);
        }
        return noteRepository.save(note);
    }
}