"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { users } from "./data"

// Fonction pour authentifier un utilisateur
export async function authenticate(username: string, password: string) {
  const user = users.find((u) => u.username === username && u.password === password)

  if (user) {
    // Stocker l'ID de l'utilisateur dans un cookie
    cookies().set("userId", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1 jour
      path: "/",
    })

    cookies().set("userRole", user.role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1 jour
      path: "/",
    })

    return { success: true, user }
  }

  return { success: false, error: "Identifiants invalides" }
}

// Fonction pour vérifier si un utilisateur est connecté
export async function getSession() {
  const userId = cookies().get("userId")?.value
  const userRole = cookies().get("userRole")?.value

  if (!userId || !userRole) {
    return null
  }

  const user = users.find((u) => u.id === userId)
  if (!user) {
    return null
  }

  return {
    id: user.id,
    name: user.name,
    role: user.role,
    matricule: user.matricule,
    department: user.department,
  }
}

// Fonction pour déconnecter un utilisateur
export async function logout() {
  cookies().delete("userId")
  cookies().delete("userRole")
  redirect("/login")
}

// Middleware pour protéger les routes
export async function requireAuth(role?: "admin" | "professor" | "student") {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  if (role && session.role !== role) {
    if (session.role === "admin") {
      redirect("/admin-dashboard")
    } else if (session.role === "professor") {
      redirect("/professor-dashboard")
    } else if (session.role === "student") {
      redirect(`/student-dashboard/${session.matricule}`)
    }
  }

  return session
}

