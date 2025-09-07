"use server"

import { revalidatePath } from "next/cache"
import { grades, updateGrade } from "./data"

// Action pour mettre à jour une note
export async function updateStudentGrade(
  courseId: string,
  studentId: string,
  semester: number,
  field: "cc" | "exam",
  value: number | null,
) {
  try {
    // Trouver la note correspondante
    const grade = grades.find((g) => g.courseId === courseId && g.studentId === studentId && g.semester === semester)

    if (!grade) {
      return { success: false, error: "Note non trouvée" }
    }

    // Mettre à jour la note
    updateGrade(grade.id, field, value)

    // Revalider le chemin pour mettre à jour l'interface
    revalidatePath(`/professor-dashboard`)

    return { success: true }
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la note:", error)
    return { success: false, error: "Une erreur est survenue" }
  }
}

// Action pour rechercher un étudiant par matricule
export async function searchStudentByMatricule(matricule: string) {
  try {
    // Rediriger vers le tableau de bord de l'étudiant
    return { success: true, matricule }
  } catch (error) {
    console.error("Erreur lors de la recherche de l'étudiant:", error)
    return { success: false, error: "Étudiant non trouvé" }
  }
}

