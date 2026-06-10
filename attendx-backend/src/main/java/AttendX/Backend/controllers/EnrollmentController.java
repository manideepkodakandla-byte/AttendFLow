package AttendX.Backend.controllers;

import AttendX.Backend.models.Course;
import AttendX.Backend.repositories.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/enrollment")
@CrossOrigin(origins = "*")
public class EnrollmentController {

    @Autowired
    private CourseRepository courseRepository;

    // Fetch ALL master courses for the dropdown
    @GetMapping("/courses")
    public List<Course> getAllAvailableCourses() {
        return courseRepository.findAll();
    }

    // Fetch ONLY the courses the student registered for
    @GetMapping("/my-courses")
    public List<Course> getMyCourses() {
        return courseRepository.findMyCourses();
    }

    // Enroll in a course (Handles both Standard and Custom courses)
    @PostMapping("/enroll")
    public ResponseEntity<?> enrollStudent(@RequestBody Course payload) {
        // If it's a custom course, it won't have an ID yet. We save it to the master list first.
        if (payload.getId() == null) {
            payload = courseRepository.save(payload);
        }
        
        // Link the course to the student
        courseRepository.enrollStudentInCourse(payload.getId());
        
        return ResponseEntity.ok(payload);
    }

    // Drop a course
    @DeleteMapping("/drop/{courseId}")
    public ResponseEntity<?> dropCourse(@PathVariable UUID courseId) {
        courseRepository.dropCourseForStudent(courseId);
        return ResponseEntity.ok(Map.of("message", "Course dropped successfully"));
    }
}