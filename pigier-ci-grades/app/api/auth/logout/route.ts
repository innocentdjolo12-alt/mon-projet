import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST() {
  // Supprimer les cookies d'authentification
  cookies().delete("userId")
  cookies().delete("userRole")

  return NextResponse.json({ success: true })
}

