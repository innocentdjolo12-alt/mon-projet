import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { students, professors, courses } from "@/lib/data"

export async function GET(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getSession()

    if (!session || session.role !== "admin") {
      return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 })
    }

    // Récupérer les données pour le tableau de bord admin
    return NextResponse.json({
      success: true,
      data: {
        students,
        professors,
        courses,
      },
    })
  } catch (error) {
    console.error("Erreur lors de la récupération des données admin:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

