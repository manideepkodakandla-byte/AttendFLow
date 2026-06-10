package AttendX.Backend.repositories;

import AttendX.Backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    
    // NEW: Allow Spring Boot to find users by their Google email
    Optional<User> findByEmail(String email);
}