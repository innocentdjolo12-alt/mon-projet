import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Récupérer les cookies d'authentification
  const userId = request.cookies.get("userId")?.value
  const userRole = request.cookies.get("userRole")?.value

  // Définir les chemins publics (qui ne nécessitent pas d'authentification)
  const publicPaths = ["/", "/login", "/about", "/contact", "/programs"]

  // Vérifier si le chemin actuel est public
  const isPublicPath = publicPaths.some((publicPath) => path === publicPath || path.startsWith("/api/"))

  // Si l'utilisateur n'est pas connecté et tente d'accéder à une page protégée
  if (!userId && !isPublicPath) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Si l'utilisateur est connecté et tente d'accéder à la page de connexion
  if (userId && path === "/login") {
    // Rediriger vers le tableau de bord approprié
    if (userRole === "admin") {
      return NextResponse.redirect(new URL("/admin-dashboard", request.url))
    } else if (userRole === "professor") {
      return NextResponse.redirect(new URL("/professor-dashboard", request.url))
    } else if (userRole === "student") {
      // Pour les étudiants, nous avons besoin de leur matricule
      // Nous le récupérerons côté client
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  // Vérifier les accès spécifiques aux rôles
  if (userId && userRole) {
    // Admin ne peut accéder qu'au tableau de bord admin
    if ((userRole === "admin" && path.startsWith("/student-dashboard")) || path.startsWith("/professor-dashboard")) {
      return NextResponse.redirect(new URL("/admin-dashboard", request.url))
    }

    // Professeur ne peut accéder qu'au tableau de bord professeur
    if ((userRole === "professor" && path.startsWith("/student-dashboard")) || path.startsWith("/admin-dashboard")) {
      return NextResponse.redirect(new URL("/professor-dashboard", request.url))
    }

    // Étudiant ne peut accéder qu'au tableau de bord étudiant
    if ((userRole === "student" && path.startsWith("/professor-dashboard")) || path.startsWith("/admin-dashboard")) {
      // La redirection vers le tableau de bord étudiant spécifique sera gérée côté client
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}

