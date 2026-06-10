package AttendX.Backend.security;

import AttendX.Backend.models.User;
import AttendX.Backend.repositories.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Optional;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // 1. Look for the "Authorization" header in the incoming request
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;

        // 2. If the header is missing or doesn't start with "Bearer ", reject it and move on
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Extract the token (Remove "Bearer " from the start)
        jwt = authHeader.substring(7);
        
        try {
            userEmail = jwtUtil.extractEmail(jwt);

            // 4. If we found an email, and the user isn't already authenticated in this session
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                
                // 5. Find the user in the database
                Optional<User> userOptional = userRepository.findByEmail(userEmail);

                if (userOptional.isPresent() && jwtUtil.isTokenValid(jwt, userEmail)) {
                    // 6. Token is valid! Create a secure authentication token for Spring Boot
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userOptional.get(), // Put the whole User object in the context
                            null, 
                            new ArrayList<>() // Empty list of authorities/roles for now
                    );
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    
                    // 7. Officially log the user in for this exact split-second request
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception e) {
            // If the token is expired or malformed, it drops down here and the request is blocked
            System.out.println("Invalid JWT Token: " + e.getMessage());
        }

        // Pass the request down the chain
        filterChain.doFilter(request, response);
    }
}