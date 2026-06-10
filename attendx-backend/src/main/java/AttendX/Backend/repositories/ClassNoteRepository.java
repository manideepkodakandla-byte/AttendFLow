package AttendX.Backend.repositories;

import AttendX.Backend.models.ClassNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClassNoteRepository extends JpaRepository<ClassNote, UUID> {
    Optional<ClassNote> findByDate(LocalDate date);
}