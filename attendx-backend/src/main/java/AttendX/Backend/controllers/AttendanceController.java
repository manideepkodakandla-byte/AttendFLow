package AttendX.Backend.controllers;

import AttendX.Backend.repositories.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @GetMapping("/{courseId}/{year}/{month}")
    public List<Map<String, Object>> getMonthlyData(@PathVariable UUID courseId, @PathVariable int year, @PathVariable int month) {
        return attendanceRepository.getMonthlyAttendance(courseId, month, year);
    }
    @GetMapping("/stats")
    public List<Map<String, Object>> getOverallStats() {
        return attendanceRepository.getCourseAttendanceStats();
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveAttendance(@RequestBody Map<String, String> payload) {
        UUID courseId = UUID.fromString(payload.get("courseId"));
        String date = payload.get("date");
        String status = payload.get("status");
        String note = payload.get("noteText");
        
        attendanceRepository.upsertAttendance(courseId, date, status, note);
        return ResponseEntity.ok(Map.of("message", "Saved successfully"));
    }
}