import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getProfessorCourses } from "@/lib/data"

export async function GET(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getSession()

    if (!session || session.role !== "professor") {
      return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 })
    }

    // Récupérer les cours du professeur
    const courses = getProfessorCourses(session.id)

    return NextResponse.json({
      success: true,
      courses,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des cours:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

