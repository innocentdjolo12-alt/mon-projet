"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserCircle, BookOpen, GraduationCap } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"
import { useToast } from "@/hooks/use-toast"

// Types
interface Course {
  id: string
  name: string
  credits: number
  professor: string
}

interface Grade {
  id: string
  courseId: string
  courseName: string
  cc: number | null
  exam: number | null
  final: number | null
  credits: number
}

interface Student {
  id: string
  matricule: string
  firstName: string
  lastName: string
  level: number
  department: string
  photo: string
}

export default function StudentDashboard() {
  const { matricule } = useParams<{ matricule: string }>()
  const { toast } = useToast()
  const [student, setStudent] = useState<Student | null>(null)
  const [grades, setGrades] = useState<Grade[]>([])
  const [selectedSemester, setSelectedSemester] = useState<string>("1")
  const [loading, setLoading] = useState(true)

  // Charger les données de l'étudiant
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const response = await fetch(`/api/students/${matricule}?semester=${selectedSemester}`)
        const data = await response.json()

        if (data.success) {
          setStudent(data.student)
          setGrades(data.grades)
        } else {
          toast({
            title: "Erreur",
            description: data.error || "Impossible de charger les données de l'étudiant",
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Une erreur est survenue lors du chargement des données",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchStudentData()
  }, [matricule, selectedSemester, toast])

  // Calculer la moyenne générale
  const calculateAverage = () => {
    if (grades.length === 0) return 0

    const totalPoints = grades.reduce((sum, grade) => {
      return sum + (grade.final || 0) * grade.credits
    }, 0)

    const totalCredits = grades.reduce((sum, grade) => sum + grade.credits, 0)

    return totalPoints / totalCredits
  }

  // Déterminer la mention
  const getMention = (average: number) => {
    if (average >= 16) return "Très Bien"
    if (average >= 14) return "Bien"
    if (average >= 12) return "Assez Bien"
    if (average >= 10) return "Passable"
    return "Insuffisant"
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-yellow-50">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-700 border-t-transparent"></div>
          <p className="text-blue-700">Chargement des données...</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-yellow-50">
        <div className="rounded-lg bg-white p-8 shadow-lg">
          <h2 className="mb-4 text-2xl font-bold text-red-600">Étudiant non trouvé</h2>
          <p className="mb-6">Aucun étudiant avec le matricule {matricule} n'a été trouvé.</p>
          <Link href="/login">
            <Button>Retour à la connexion</Button>
          </Link>
        </div>
      </div>
    )
  }

  const average = calculateAverage()
  const mention = getMention(average)

  return (
    <div className="min-h-screen bg-yellow-50">
      <header className="bg-blue-700 py-4 text-white">
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images-K2bpDOy25WGPAyZtQzna3kBdQkE2No.png"
              alt="Pigier Côte d'Ivoire Logo"
              width={50}
              height={50}
              className="rounded-md bg-white p-1"
            />
            <h1 className="text-xl font-bold">Pigier Côte d'Ivoire</h1>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm md:inline-block">
              Connecté en tant que: {student.firstName} {student.lastName}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card className="md:col-span-1">
            <CardHeader className="text-center">
              <CardTitle>Profil Étudiant</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="mb-4 overflow-hidden rounded-full">
                <Image
                  src={student.photo || "/placeholder.svg"}
                  alt={`${student.firstName} ${student.lastName}`}
                  width={120}
                  height={120}
                  className="h-[120px] w-[120px] rounded-full object-cover"
                />
              </div>
              <h3 className="mb-1 text-xl font-bold">
                {student.firstName} {student.lastName}
              </h3>
              <p className="mb-4 text-gray-500">Matricule: {student.matricule}</p>
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between rounded-md bg-blue-50 p-2">
                  <span className="font-medium">Niveau:</span>
                  <span>{student.level}ème Année</span>
                </div>
                <div className="flex justify-between rounded-md bg-blue-50 p-2">
                  <span className="font-medium">Filière:</span>
                  <span>{student.department}</span>
                </div>
                <div className="flex justify-between rounded-md bg-yellow-50 p-2">
                  <span className="font-medium">Moyenne Générale:</span>
                  <span className="font-bold">{average.toFixed(2)}/20</span>
                </div>
                <div className="flex justify-between rounded-md bg-yellow-50 p-2">
                  <span className="font-medium">Mention:</span>
                  <span
                    className={`font-bold ${
                      mention === "Très Bien"
                        ? "text-green-600"
                        : mention === "Bien"
                          ? "text-green-500"
                          : mention === "Assez Bien"
                            ? "text-blue-500"
                            : mention === "Passable"
                              ? "text-orange-500"
                              : "text-red-500"
                    }`}
                  >
                    {mention}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Relevé de Notes</CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Semestre:</span>
                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Semestre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Semestre 1</SelectItem>
                      <SelectItem value="2">Semestre 2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Matière</TableHead>
                    <TableHead className="text-center">CC (40%)</TableHead>
                    <TableHead className="text-center">Examen (60%)</TableHead>
                    <TableHead className="text-center">Note Finale</TableHead>
                    <TableHead className="text-center">Crédits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grades.map((grade) => (
                    <TableRow key={grade.id}>
                      <TableCell className="font-medium">{grade.courseId}</TableCell>
                      <TableCell>{grade.courseName}</TableCell>
                      <TableCell className="text-center">{grade.cc !== null ? grade.cc : "-"}/20</TableCell>
                      <TableCell className="text-center">{grade.exam !== null ? grade.exam : "-"}/20</TableCell>
                      <TableCell className="text-center font-bold">
                        {grade.final !== null ? (
                          <span
                            className={
                              grade.final >= 14
                                ? "text-green-600"
                                : grade.final >= 12
                                  ? "text-green-500"
                                  : grade.final >= 10
                                    ? "text-blue-500"
                                    : "text-red-500"
                            }
                          >
                            {grade.final.toFixed(2)}/20
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="text-center">{grade.credits}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-6 rounded-md bg-blue-50 p-4">
                <h4 className="mb-2 font-semibold">Récapitulatif du Semestre {selectedSemester}</h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-md bg-white p-3 text-center shadow-sm">
                    <p className="text-sm text-gray-500">Moyenne</p>
                    <p className="text-xl font-bold text-blue-700">{average.toFixed(2)}/20</p>
                  </div>
                  <div className="rounded-md bg-white p-3 text-center shadow-sm">
                    <p className="text-sm text-gray-500">Crédits Validés</p>
                    <p className="text-xl font-bold text-blue-700">
                      {grades.filter((g) => (g.final || 0) >= 10).reduce((sum, g) => sum + g.credits, 0)}
                    </p>
                  </div>
                  <div className="rounded-md bg-white p-3 text-center shadow-sm">
                    <p className="text-sm text-gray-500">Mention</p>
                    <p
                      className={`text-xl font-bold ${
                        mention === "Très Bien"
                          ? "text-green-600"
                          : mention === "Bien"
                            ? "text-green-500"
                            : mention === "Assez Bien"
                              ? "text-blue-500"
                              : mention === "Passable"
                                ? "text-orange-500"
                                : "text-red-500"
                      }`}
                    >
                      {mention}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="courses">
              <BookOpen className="mr-2 h-4 w-4" />
              Mes Cours
            </TabsTrigger>
            <TabsTrigger value="progress">
              <GraduationCap className="mr-2 h-4 w-4" />
              Progression
            </TabsTrigger>
            <TabsTrigger value="profile">
              <UserCircle className="mr-2 h-4 w-4" />
              Mon Profil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>Mes Cours - Semestre {selectedSemester}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {grades.map((grade) => (
                    <div
                      key={grade.id}
                      className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
                    >
                      <h3 className="mb-2 text-lg font-semibold text-blue-700">{grade.courseName}</h3>
                      <p className="mb-1 text-sm text-gray-500">Code: {grade.courseId}</p>
                      <p className="mb-1 text-sm text-gray-500">Crédits: {grade.credits}</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full ${
                            (grade.final || 0) >= 14
                              ? "bg-green-500"
                              : (grade.final || 0) >= 10
                                ? "bg-blue-500"
                                : "bg-red-500"
                          }`}
                          style={{ width: `${Math.min(((grade.final || 0) / 20) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <div className="mt-2 text-right">
                        <span
                          className={`font-bold ${
                            (grade.final || 0) >= 14
                              ? "text-green-600"
                              : (grade.final || 0) >= 10
                                ? "text-blue-600"
                                : "text-red-600"
                          }`}
                        >
                          {grade.final !== null ? `${grade.final.toFixed(2)}/20` : "Non évalué"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress">
            <Card>
              <CardHeader>
                <CardTitle>Ma Progression Académique</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6 rounded-lg bg-blue-50 p-4">
                  <h3 className="mb-3 text-lg font-semibold">Progression Globale</h3>
                  <div className="mb-2 flex items-center justify-between">
                    <span>
                      Année {student.level} - {student.department}
                    </span>
                    <span className="font-medium">{Math.round((average / 20) * 100)}% complété</span>
                  </div>
                  <div className="h-4 overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full ${
                        average >= 14 ? "bg-green-500" : average >= 10 ? "bg-blue-500" : "bg-red-500"
                      }`}
                      style={{ width: `${Math.min((average / 20) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-4 text-lg font-semibold">Crédits</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Crédits validés</span>
                          <span className="font-medium">
                            {grades.filter((g) => (g.final || 0) >= 10).reduce((sum, g) => sum + g.credits, 0)} /
                            {grades.reduce((sum, g) => sum + g.credits, 0)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-green-500"
                            style={{
                              width: `${Math.min(
                                (grades.filter((g) => (g.final || 0) >= 10).reduce((sum, g) => sum + g.credits, 0) /
                                  grades.reduce((sum, g) => sum + g.credits, 0)) *
                                  100,
                                100,
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Crédits en cours</span>
                          <span className="font-medium">
                            {grades.filter((g) => g.final === null).reduce((sum, g) => sum + g.credits, 0)} /
                            {grades.reduce((sum, g) => sum + g.credits, 0)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-yellow-500"
                            style={{
                              width: `${Math.min(
                                (grades.filter((g) => g.final === null).reduce((sum, g) => sum + g.credits, 0) /
                                  grades.reduce((sum, g) => sum + g.credits, 0)) *
                                  100,
                                100,
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-4 text-lg font-semibold">Performance par Catégorie</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Matières Techniques</span>
                          <span className="font-medium">15.2/20</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div className="h-full bg-blue-500" style={{ width: "76%" }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Matières Générales</span>
                          <span className="font-medium">14.5/20</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div className="h-full bg-blue-500" style={{ width: "72.5%" }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Projets Pratiques</span>
                          <span className="font-medium">16.8/20</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div className="h-full bg-green-500" style={{ width: "84%" }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Informations Personnelles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <div className="mb-6 flex flex-col items-center">
                      <div className="mb-4 overflow-hidden rounded-full">
                        <Image
                          src={student.photo || "/placeholder.svg"}
                          alt={`${student.firstName} ${student.lastName}`}
                          width={150}
                          height={150}
                          className="h-[150px] w-[150px] rounded-full object-cover"
                        />
                      </div>
                      <Button variant="outline" size="sm">
                        Changer la photo
                      </Button>
                    </div>

                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <div>
                        <h3 className="mb-2 font-semibold">Informations de Base</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between rounded-md bg-gray-50 p-2">
                            <span className="font-medium">Nom:</span>
                            <span>{student.lastName}</span>
                          </div>
                          <div className="flex justify-between rounded-md bg-gray-50 p-2">
                            <span className="font-medium">Prénom:</span>
                            <span>{student.firstName}</span>
                          </div>
                          <div className="flex justify-between rounded-md bg-gray-50 p-2">
                            <span className="font-medium">Matricule:</span>
                            <span>{student.matricule}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-2 font-semibold">Informations Académiques</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Filière:</span>
                          <span>{student.department}</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Niveau:</span>
                          <span>{student.level}ème Année</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Statut:</span>
                          <span className="text-green-600">Actif</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Année Académique:</span>
                          <span>2023-2024</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-2 font-semibold">Coordonnées</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Email:</span>
                          <span>
                            {student.firstName.toLowerCase()}.{student.lastName.toLowerCase()}@etudiant.pigier-ci.com
                          </span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Téléphone:</span>
                          <span>+225 XX XX XX XX</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Adresse:</span>
                          <span>Abidjan, Côte d'Ivoire</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button variant="outline" className="mr-2">
                        Modifier le profil
                      </Button>
                      <Button>Changer le mot de passe</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

