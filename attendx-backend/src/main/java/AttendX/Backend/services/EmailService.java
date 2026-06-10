package AttendX.Backend.services; 

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    // Spring automatically injects the mail sender we configured in application.properties
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendAttendanceWarning(String toEmail, String studentName, String courseName, double attendancePercentage) {
        SimpleMailMessage message = new SimpleMailMessage();
        
        message.setTo(toEmail);
        message.setSubject("⚠️ Action Required: Attendance Warning for " + courseName);
        message.setText("Hi " + studentName + ",\n\n" +
                "This is an automated alert from AttendFlow. Your current attendance in " + courseName + 
                " has dropped to " + String.format("%.1f", attendancePercentage) + "%.\n\n" +
                "Please ensure you attend the upcoming classes to maintain the required 75% threshold.\n\n" +
                "Best,\nThe AttendFlow System");

        mailSender.send(message);
        System.out.println("Warning email successfully sent to: " + toEmail);
    }
}