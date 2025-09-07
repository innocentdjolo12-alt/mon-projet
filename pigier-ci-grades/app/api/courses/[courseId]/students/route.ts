import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getCourseStudents, getCourseGrades } from "@/lib/data"

export async function GET(request: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    // Vérifier l'authentification
    const session = await getSession()

    if (!session || (session.role !== "professor" && session.role !== "admin")) {
      return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 })
    }

    const courseId = params.courseId

    // Récupérer le semestre depuis les paramètres de requête
    const searchParams = request.nextUrl.searchParams
    const semester = Number.parseInt(searchParams.get("semester") || "1")

    // Récupérer les étudiants du cours
    const students = getCourseStudents(courseId)

    // Récupérer les notes des étudiants pour ce cours
    const grades = getCourseGrades(courseId, semester)

    return NextResponse.json({
      success: true,
      students,
      grades,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des étudiants du cours:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

