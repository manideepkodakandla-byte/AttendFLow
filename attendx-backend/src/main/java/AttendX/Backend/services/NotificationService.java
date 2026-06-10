package AttendX.Backend.services;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    // This pushes a live string to a specific user's private channel
    public void pushLiveNotification(String userEmail, String message) {
        // The channel name will look like: /topic/alerts/manideepkodakandla@gmail.com
        String channel = "/topic/alerts/" + userEmail;
        
        messagingTemplate.convertAndSend(channel, message);
        System.out.println("📡 Live WebSocket ping sent to: " + userEmail);
    }
}