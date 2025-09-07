// Types
export interface User {
  id: string
  username: string
  password: string
  role: "admin" | "professor" | "student"
  name: string
  email?: string
  department?: string
  matricule?: string
  level?: number
  photo?: string
}

export interface Course {
  id: string
  code: string
  name: string
  level: number
  department: string
  credits: number
  professorId: string
  students: number
}

export interface Student {
  id: string
  matricule: string
  firstName: string
  lastName: string
  level: number
  department: string
  photo: string
}

export interface Grade {
  id: string
  courseId: string
  studentId: string
  cc: number | null
  exam: number | null
  final: number | null
  semester: number
}

// Mock data
export const users: User[] = [
  {
    id: "admin1",
    username: "admin1",
    password: "1234",
    role: "admin",
    name: "Administrateur Principal",
    email: "admin@pigier-ci.com",
  },
  {
    id: "prof1",
    username: "prof1",
    password: "1234",
    role: "professor",
    name: "Diallo Mamadou",
    email: "m.diallo@pigier-ci.com",
    department: "Informatique",
    photo: "/placeholder.svg?height=150&width=150",
  },
  {
    id: "prof2",
    username: "prof2",
    password: "1234",
    role: "professor",
    name: "Koné Aminata",
    email: "a.kone@pigier-ci.com",
    department: "Marketing",
    photo: "/placeholder.svg?height=150&width=150",
  },
  {
    id: "0072769",
    username: "0072769",
    password: "1234",
    role: "student",
    name: "Jean Kouassi",
    matricule: "0072769",
    level: 2,
    department: "Informatique",
    photo: "/placeholder.svg?height=150&width=150",
  },
  {
    id: "0072770",
    username: "0072770",
    password: "1234",
    role: "student",
    name: "Marie Koffi",
    matricule: "0072770",
    level: 2,
    department: "Marketing",
    photo: "/placeholder.svg?height=150&width=150",
  },
]

export const courses: Course[] = [
  {
    id: "c1",
    code: "CS101",
    name: "Programmation Web",
    level: 2,
    department: "Informatique",
    credits: 6,
    professorId: "prof1",
    students: 45,
  },
  {
    id: "c2",
    code: "CS102",
    name: "Bases de données",
    level: 2,
    department: "Informatique",
    credits: 4,
    professorId: "prof1",
    students: 42,
  },
  {
    id: "c3",
    code: "CS103",
    name: "Algorithmes",
    level: 1,
    department: "Informatique",
    credits: 5,
    professorId: "prof1",
    students: 60,
  },
  {
    id: "c4",
    code: "MK201",
    name: "Marketing Digital",
    level: 2,
    department: "Marketing",
    credits: 5,
    professorId: "prof2",
    students: 38,
  },
  {
    id: "c5",
    code: "FN301",
    name: "Finance d'Entreprise",
    level: 3,
    department: "Finance",
    credits: 6,
    professorId: "prof2",
    students: 25,
  },
]

export const students: Student[] = Array.from({ length: 20 }, (_, i) => ({
  id: `s${i + 1}`,
  matricule: i === 0 ? "0072769" : i === 1 ? "0072770" : `00${70000 + i}`,
  firstName: ["Jean", "Marie", "Pierre", "Sophie", "Konan", "Aya", "Kouadio", "Aminata", "Seydou", "Fatou"][i % 10],
  lastName: ["Kouassi", "Koffi", "Koné", "Touré", "Diallo", "Bamba", "Ouattara", "Traoré", "Coulibaly", "Yao"][i % 10],
  level: (i % 3) + 1,
  department: ["Informatique", "Marketing", "Finance", "Assistant de Direction"][i % 4],
  photo: "/placeholder.svg?height=150&width=150",
}))

// Générer des notes pour chaque étudiant dans chaque cours
export const grades: Grade[] = []

// Pour chaque cours
courses.forEach((course) => {
  // Pour chaque étudiant du même département et niveau que le cours
  students
    .filter((student) => student.department === course.department && student.level === course.level)
    .forEach((student) => {
      // Générer des notes aléatoires
      const cc = Math.floor(Math.random() * 11) + 10 // Note entre 10 et 20
      const exam = Math.floor(Math.random() * 11) + 10 // Note entre 10 et 20
      const final = cc * 0.4 + exam * 0.6

      // Ajouter pour le semestre 1
      grades.push({
        id: `g-${course.id}-${student.id}-1`,
        courseId: course.id,
        studentId: student.id,
        cc,
        exam,
        final,
        semester: 1,
      })

      // Ajouter pour le semestre 2 (avec des notes différentes)
      grades.push({
        id: `g-${course.id}-${student.id}-2`,
        courseId: course.id,
        studentId: student.id,
        cc: Math.floor(Math.random() * 11) + 10,
        exam: Math.floor(Math.random() * 11) + 10,
        final: Math.floor(Math.random() * 11) + 10,
        semester: 2,
      })
    })
})

// Fonctions d'accès aux données
export function getStudentByMatricule(matricule: string): Student | undefined {
  return students.find((student) => student.matricule === matricule)
}

export function getStudentGrades(studentId: string, semester: number): any[] {
  const studentGrades = grades.filter((grade) => grade.studentId === studentId && grade.semester === semester)

  return studentGrades.map((grade) => {
    const course = courses.find((c) => c.id === grade.courseId)
    return {
      id: grade.id,
      courseId: course?.code || "",
      courseName: course?.name || "",
      cc: grade.cc,
      exam: grade.exam,
      final: grade.final,
      credits: course?.credits || 0,
    }
  })
}

export function getProfessorCourses(professorId: string): Course[] {
  return courses.filter((course) => course.professorId === professorId)
}

export function getCourseStudents(courseId: string): Student[] {
  const course = courses.find((c) => c.id === courseId)
  if (!course) return []

  return students.filter((student) => student.department === course.department && student.level === course.level)
}

export function getCourseGrades(courseId: string, semester: number): any[] {
  const courseStudents = getCourseStudents(courseId)

  return courseStudents.map((student) => {
    const grade = grades.find(
      (g) => g.courseId === courseId && g.studentId === student.id && g.semester === semester,
    ) || { cc: null, exam: null, final: null }

    return {
      studentId: student.id,
      studentMatricule: student.matricule,
      studentName: `${student.firstName} ${student.lastName}`,
      cc: grade.cc,
      exam: grade.exam,
      final: grade.final,
    }
  })
}

export function updateGrade(gradeId: string, field: "cc" | "exam", value: number | null): void {
  const grade = grades.find((g) => g.id === gradeId)
  if (!grade) return

  grade[field] = value

  // Recalculer la note finale si les deux notes sont présentes
  if (grade.cc !== null && grade.exam !== null) {
    grade.final = grade.cc * 0.4 + grade.exam * 0.6
  } else {
    grade.final = null
  }
}

