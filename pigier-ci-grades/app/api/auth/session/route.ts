import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 })
    }

    return NextResponse.json({
      success: true,
      user: session,
    })
  } catch (error) {
    console.error("Erreur lors de la récupération de la session:", error)
    return NextResponse.json({ success: false, error: "Une erreur est survenue" }, { status: 500 })
  }
}

