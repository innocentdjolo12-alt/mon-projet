import { type NextRequest, NextResponse } from "next/server"
import { authenticate } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { username, password, role } = await request.json()

    // Vérifier que les champs requis sont présents
    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Identifiant et mot de passe requis" }, { status: 400 })
    }

    // Authentifier l'utilisateur
    const result = await authenticate(username, password)

    if (result.success) {
      // Vérifier que le rôle correspond
      if (role && result.user.role !== role) {
        return NextResponse.json({ success: false, error: "Type de compte incorrect" }, { status: 403 })
      }

      return NextResponse.json({
        success: true,
        user: {
          id: result.user.id,
          name: result.user.name,
          role: result.user.role,
          matricule: result.user.matricule,
        },
      })
    }

    return NextResponse.json({ success: false, error: result.error }, { status: 401 })
  } catch (error) {
    console.error("Erreur d'authentification:", error)
    return NextResponse.json(
      { success: false, error: "Une erreur est survenue lors de l'authentification" },
      { status: 500 },
    )
  }
}

