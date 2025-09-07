import { type NextRequest, NextResponse } from "next/server"
import { getStudentByMatricule, getStudentGrades } from "@/lib/data"

export async function GET(request: NextRequest, { params }: { params: { matricule: string } }) {
  try {
    const matricule = params.matricule
    const student = getStudentByMatricule(matricule)

    if (!student) {
      return NextResponse.json({ success: false, error: "Étudiant non trouvé" }, { status: 404 })
    }

    // Récupérer le semestre depuis les paramètres de requête
    const searchParams = request.nextUrl.searchParams
    const semester = Number.parseInt(searchParams.get("semester") || "1")

    // Récupérer les notes de l'étudiant
    const grades = getStudentGrades(student.id, semester)

    return NextResponse.json({
      success: true,
      student,
      grades,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des données de l'étudiant:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

