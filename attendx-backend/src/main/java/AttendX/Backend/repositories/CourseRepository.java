package AttendX.Backend.repositories;

import AttendX.Backend.models.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Repository
public interface CourseRepository extends JpaRepository<Course, UUID> {
    
    // 1. Get courses the student is actually registered for
    @Query(value = "SELECT c.* FROM courses c JOIN student_courses sc ON c.id = sc.course_id WHERE sc.student_id = (SELECT id FROM users LIMIT 1)", nativeQuery = true)
    List<Course> findMyCourses();

    // 2. Add a course to the student's profile
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO student_courses (student_id, course_id) VALUES ((SELECT id FROM users LIMIT 1), ?1) ON CONFLICT DO NOTHING", nativeQuery = true)
    void enrollStudentInCourse(UUID courseId);

    // 3. Remove a course from the student's profile
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM student_courses WHERE student_id = (SELECT id FROM users LIMIT 1) AND course_id = ?1", nativeQuery = true)
    void dropCourseForStudent(UUID courseId);
}