package AttendX.Backend.controllers;

import AttendX.Backend.models.User;
import AttendX.Backend.repositories.UserRepository;
import AttendX.Backend.security.JwtUtil;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    // Replace this with your actual Google Client ID later!
    private static final String GOOGLE_CLIENT_ID = "306156680975-k0629ujor0bu5btqudqknhpviod9mu4b.apps.googleusercontent.com";

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/google")
    public ResponseEntity<?> verifyGoogleToken(@RequestBody Map<String, String> payload) {
        String googleToken = payload.get("token");

        try {
            // 1. Verify the token with Google's official library
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(GOOGLE_CLIENT_ID))
                    .build();

            GoogleIdToken idToken = verifier.verify(googleToken);

            if (idToken != null) {
                GoogleIdToken.Payload googlePayload = idToken.getPayload();

                // 2. Extract User Data from Google
                String email = googlePayload.getEmail();
                String name = (String) googlePayload.get("name");
                String pictureUrl = (String) googlePayload.get("picture");

                // 3. Check if user exists in our database, or create them if they are new
                Optional<User> existingUser = userRepository.findByEmail(email);
                User user;
                
                if (existingUser.isPresent()) {
                    user = existingUser.get();
                } else {
                    user = new User();
                    user.setFullName(name);
                    user.setEmail(email);
                    user.setPictureUrl(pictureUrl);
                    user.setRole(User.Role.STUDENT);
                    user = userRepository.save(user); // Save new user to PostgreSQL
                }

                // 4. Generate our own secure backend JWT
                String customJwt = jwtUtil.generateToken(email);

                // 5. Send the token and user info back to React
                return ResponseEntity.ok(Map.of(
                        "token", customJwt,
                        "user", user
                ));

            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Google token.");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Authentication failed.");
        }
    }
}