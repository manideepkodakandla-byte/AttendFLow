package AttendX.Backend.repositories;

import AttendX.Backend.models.MasterSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MasterSlotRepository extends JpaRepository<MasterSlot, UUID> {
    // This automatically generates: SELECT * FROM master_slots WHERE slot_letter = ?
    List<MasterSlot> findBySlotLetter(String slotLetter);
}