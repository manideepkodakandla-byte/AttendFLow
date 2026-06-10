package AttendX.Backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling; // <-- Add this import

@SpringBootApplication
@EnableScheduling
public class AttendxBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(AttendxBackendApplication.class, args);
	}

}
