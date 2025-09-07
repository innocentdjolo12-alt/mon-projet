import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { updateStudentGrade } from "@/lib/actions"

export async function POST(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getSession()

    if (!session || (session.role !== "professor" && session.role !== "admin")) {
      return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 })
    }

    const { courseId, studentId, semester, field, value } = await request.json()

    // Vérifier que les champs requis sont présents
    if (!courseId || !studentId || !semester || !field) {
      return NextResponse.json({ success: false, error: "Données incomplètes" }, { status: 400 })
    }

    // Mettre à jour la note
    const result = await updateStudentGrade(courseId, studentId, semester, field, value)

    if (result.success) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la note:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

