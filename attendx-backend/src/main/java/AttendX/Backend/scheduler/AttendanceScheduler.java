package AttendX.Backend.scheduler;

import AttendX.Backend.services.EmailService;
import AttendX.Backend.services.NotificationService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AttendanceScheduler {

    private final EmailService emailService;
    private final NotificationService notificationService; // Add this!

    // Update the constructor to accept both services
    public AttendanceScheduler(EmailService emailService, NotificationService notificationService) {
        this.emailService = emailService;
        this.notificationService = notificationService;
    }

    // Let's set a 10-second timer to test the live WebSockets!
    @Scheduled(fixedRate = 10000)
    public void testLiveWebSockets() {
        // Replace with your exact Google email
        notificationService.pushLiveNotification("manideepkodakandla@gmail.com", "PING!");
    }
    
    // (Keep your weekly email cron job commented out or running normally below this)
}