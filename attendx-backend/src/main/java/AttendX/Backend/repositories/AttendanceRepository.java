package AttendX.Backend.repositories;

import AttendX.Backend.models.Course; // Reusing course model for simplicity in imports
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public interface AttendanceRepository extends JpaRepository<Course, UUID> {

    // 1. Fetch all attendance for a specific course in a specific month
    @Query(value = "SELECT class_date, status, note_text FROM attendance_records WHERE student_id = (SELECT id FROM users LIMIT 1) AND course_id = ?1 AND EXTRACT(MONTH FROM class_date) = ?2 AND EXTRACT(YEAR FROM class_date) = ?3", nativeQuery = true)
    List<Map<String, Object>> getMonthlyAttendance(UUID courseId, int month, int year);

    // 2. Insert or Update the attendance record
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO attendance_records (student_id, course_id, class_date, status, note_text) VALUES ((SELECT id FROM users LIMIT 1), ?1, CAST(?2 AS DATE), ?3, ?4) ON CONFLICT (student_id, course_id, class_date) DO UPDATE SET status = EXCLUDED.status, note_text = EXCLUDED.note_text", nativeQuery = true)
    void upsertAttendance(UUID courseId, String classDate, String status, String noteText);
    // 3. Get total semester statistics for the Dashboard
    @Query(value = "SELECT CAST(c.id AS VARCHAR) as id, c.course_name as name, c.course_code as code, c.slot_letter as slot, c.faculty_name as faculty, " +
                   "COUNT(a.id) FILTER (WHERE a.status = 'PRESENT') as attended, " +
                   "COUNT(a.id) FILTER (WHERE a.status IN ('PRESENT', 'ABSENT')) as total " +
                   "FROM courses c " +
                   "JOIN student_courses sc ON c.id = sc.course_id " +
                   "LEFT JOIN attendance_records a ON c.id = a.course_id AND a.student_id = sc.student_id " +
                   "WHERE sc.student_id = (SELECT id FROM users LIMIT 1) " +
                   "GROUP BY c.id, c.course_name, c.course_code, c.slot_letter, c.faculty_name", nativeQuery = true)
    List<Map<String, Object>> getCourseAttendanceStats();
}