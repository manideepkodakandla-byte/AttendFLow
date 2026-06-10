package AttendX.Backend.controllers;

import AttendX.Backend.models.User;
import AttendX.Backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // Allows your React frontend to talk to this backend
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // GET request to fetch all users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // POST request to create a new user manually (for testing)
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userRepository.save(user);
    }
}