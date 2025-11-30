// school-db.js
// Simple in-memory JSON database

const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "school-db.json");
let db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));

// ---------- Utilities ----------
const saveDB = () => {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
};

const findById = (collectionName, id) =>
  db[collectionName].find((x) => x.id === id);

// ---------- Students CRUD ----------
function addStudent(student) {
  if (findById("students", student.id)) {
    throw new Error("Student ID already exists.");
  }
  db.students.push(student);
  saveDB();
}

function updateStudent(id, patch) {
  const s = findById("students", id);
  if (!s) throw new Error("Student not found.");
  Object.assign(s, patch);
  saveDB();
}

function deleteStudent(id) {
  db.students = db.students.filter((s) => s.id !== id);
  // also delete enrollments of this student
  db.enrollments = db.enrollments.filter((e) => e.studentId !== id);
  saveDB();
}

// ---------- Teachers CRUD ----------
function addTeacher(teacher) {
  if (findById("teachers", teacher.id)) {
    throw new Error("Teacher ID already exists.");
  }
  db.teachers.push(teacher);
  saveDB();
}

// ---------- Subjects CRUD ----------
function addSubject(subject) {
  if (findById("subjects", subject.id)) {
    throw new Error("Subject ID already exists.");
  }
  db.subjects.push(subject);
  saveDB();
}

// ---------- Classes CRUD ----------
function addClass(cls) {
  if (!findById("subjects", cls.subjectId))
    throw new Error("Subject does not exist.");
  if (!findById("teachers", cls.teacherId))
    throw new Error("Teacher does not exist.");

  db.classes.push(cls);
  saveDB();
}

// ---------- Enrollments ----------
function enrollStudent(studentId, classId) {
  if (!findById("students", studentId))
    throw new Error("Student does not exist.");
  if (!findById("classes", classId))
    throw new Error("Class does not exist.");

  const already = db.enrollments.find(
    (e) => e.studentId === studentId && e.classId === classId
  );
  if (already) throw new Error("Student already enrolled.");

  db.enrollments.push({
    id: `enr_${Date.now()}`,
    studentId,
    classId,
    dateEnrolled: new Date().toISOString().slice(0, 10),
    finalGrade: null
  });
  saveDB();
}

// ---------- Queries / Reports ----------
function getStudentSchedule(studentId) {
  const enrollments = db.enrollments.filter((e) => e.studentId === studentId);

  return enrollments.map((e) => {
    const cls = findById("classes", e.classId);
    const subject = findById("subjects", cls.subjectId);
    const teacher = findById("teachers", cls.teacherId);

    return {
      classId: cls.id,
      subject: `${subject.code} - ${subject.name}`,
      teacher: `${teacher.firstName} ${teacher.lastName}`,
      section: cls.section,
      schedule: cls.schedule
    };
  });
}

function getClassRoster(classId) {
  const enrollments = db.enrollments.filter((e) => e.classId === classId);
  return enrollments.map((e) => findById("students", e.studentId));
}

// ---------- Demo ----------
console.log("Schedule for stu_001:");
console.log(getStudentSchedule("stu_001"));

console.log("\nRoster for cls_001:");
console.log(getClassRoster("cls_001"));

/*
To test CRUD quickly, uncomment:

addStudent({
  id: "stu_003",
  firstName: "Leo",
  lastName: "Garcia",
  gradeLevel: 9,
  email: "leo.garcia@school.edu",
  createdAt: new Date().toISOString()
});

enrollStudent("stu_003", "cls_001");
*/
