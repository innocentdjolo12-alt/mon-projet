import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"

export default function Home() {
  async function handleSearch(formData: FormData) {
    "use server"
    const matricule = formData.get("matricule") as string
    if (matricule) {
      redirect(`/student-dashboard/${matricule}`)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-yellow-300 py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images-K2bpDOy25WGPAyZtQzna3kBdQkE2No.png"
              alt="Pigier Côte d'Ivoire Logo"
              width={80}
              height={80}
              className="rounded-md"
            />
            <h1 className="text-2xl font-bold text-blue-700">Pigier Côte d'Ivoire</h1>
          </div>
          <nav className="hidden space-x-4 md:flex">
            <Link href="/login" className="text-blue-700 hover:text-blue-900">
              Connexion
            </Link>
            <Link href="/about" className="text-blue-700 hover:text-blue-900">
              À propos
            </Link>
            <Link href="/contact" className="text-blue-700 hover:text-blue-900">
              Contact
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-gradient-to-b from-yellow-200 to-yellow-100 py-16">
          <div className="container text-center">
            <h2 className="mb-6 text-4xl font-bold text-blue-700">Système de Gestion des Notes</h2>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-blue-900">
              Plateforme dédiée à la gestion et consultation des notes pour les étudiants et professeurs de Pigier Côte
              d'Ivoire.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/login?role=student">
                <Button size="lg" className="bg-blue-700 hover:bg-blue-800">
                  Espace Étudiant
                </Button>
              </Link>
              <Link href="/login?role=professor">
                <Button size="lg" className="bg-blue-700 hover:bg-blue-800">
                  Espace Professeur
                </Button>
              </Link>
              <Link href="/login?role=admin">
                <Button size="lg" className="bg-blue-700 hover:bg-blue-800">
                  Administration
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container">
            <h2 className="mb-10 text-center text-3xl font-bold text-blue-700">Nos Filières</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Informatique",
                  description: "Formation en développement, réseaux et systèmes d'information.",
                  icon: "💻",
                },
                {
                  title: "Marketing",
                  description: "Stratégies marketing, communication et études de marché.",
                  icon: "📊",
                },
                {
                  title: "Finance",
                  description: "Gestion financière, comptabilité et analyse financière.",
                  icon: "💰",
                },
                {
                  title: "Assistant de Direction",
                  description: "Compétences administratives et organisationnelles.",
                  icon: "📝",
                },
              ].map((filiere, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-blue-200 bg-white p-6 shadow-md transition-all hover:shadow-lg"
                >
                  <div className="mb-4 text-4xl">{filiere.icon}</div>
                  <h3 className="mb-2 text-xl font-semibold text-blue-700">{filiere.title}</h3>
                  <p className="text-gray-600">{filiere.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-blue-700 py-16 text-white">
          <div className="container text-center">
            <h2 className="mb-6 text-3xl font-bold">Accès Rapide aux Notes</h2>
            <p className="mx-auto mb-8 max-w-2xl">
              Les étudiants peuvent consulter leurs notes en utilisant leur numéro matricule.
            </p>
            <div className="mx-auto max-w-md">
              <form action={handleSearch} className="flex flex-col gap-4 sm:flex-row">
                <input
                  type="text"
                  name="matricule"
                  placeholder="Entrez votre matricule (ex: 0072769)"
                  className="flex-1 rounded-md border border-blue-300 bg-white px-4 py-2 text-blue-900 focus:border-yellow-400 focus:outline-none"
                />
                <Button type="submit" className="bg-yellow-400 text-blue-900 hover:bg-yellow-500">
                  Consulter
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-blue-800 py-8 text-white">
        <div className="container">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="mb-4 text-lg font-semibold">Pigier Côte d'Ivoire</h3>
              <p>Institution d'excellence pour l'enseignement supérieur.</p>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-semibold">Contact</h3>
              <p>Adresse: Abidjan, Côte d'Ivoire</p>
              <p>Email: contact@pigier-ci.com</p>
              <p>Téléphone: +225 XX XX XX XX</p>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-semibold">Liens Rapides</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="hover:text-yellow-300">
                    À propos
                  </Link>
                </li>
                <li>
                  <Link href="/programs" className="hover:text-yellow-300">
                    Programmes
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-yellow-300">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-blue-700 pt-4 text-center">
            <p>&copy; {new Date().getFullYear()} Pigier Côte d'Ivoire. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

