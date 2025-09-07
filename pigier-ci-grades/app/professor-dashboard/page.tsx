"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { BookOpen, Users, GraduationCap, UserCircle, Search, Edit, Save, X } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"

// Types
interface Course {
  id: string
  code: string
  name: string
  level: number
  department: string
  credits: number
  students: number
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

interface Grade {
  studentId: string
  studentMatricule: string
  studentName: string
  cc: number | null
  exam: number | null
  final: number | null
}

interface Professor {
  id: string
  name: string
  email: string
  department: string
  photo: string
}

export default function ProfessorDashboard() {
  const { toast } = useToast()
  const [professor, setProfessor] = useState<Professor | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [editingGrades, setEditingGrades] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [selectedSemester, setSelectedSemester] = useState<string>("1")

  // Charger les données du professeur et ses cours
  useEffect(() => {
    const fetchProfessorData = async () => {
      try {
        // Récupérer la session
        const sessionResponse = await fetch("/api/auth/session")
        const sessionData = await sessionResponse.json()

        if (!sessionData.success) {
          toast({
            title: "Erreur de session",
            description: "Veuillez vous reconnecter",
            variant: "destructive",
          })
          return
        }

        setProfessor({
          id: sessionData.user.id,
          name: sessionData.user.name,
          email: sessionData.user.email || "",
          department: sessionData.user.department || "",
          photo: sessionData.user.photo || "/placeholder.svg?height=150&width=150",
        })

        // Récupérer les cours du professeur
        const coursesResponse = await fetch("/api/professors/courses")
        const coursesData = await coursesResponse.json()

        if (coursesData.success) {
          setCourses(coursesData.courses)
          if (coursesData.courses.length > 0) {
            setSelectedCourse(coursesData.courses[0].id)
          }
        } else {
          toast({
            title: "Erreur",
            description: coursesData.error || "Impossible de charger les cours",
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

    fetchProfessorData()
  }, [toast])

  // Charger les étudiants lorsqu'un cours est sélectionné
  useEffect(() => {
    if (selectedCourse) {
      setLoading(true)

      const fetchCourseStudents = async () => {
        try {
          const response = await fetch(`/api/courses/${selectedCourse}/students?semester=${selectedSemester}`)
          const data = await response.json()

          if (data.success) {
            setStudents(data.students)
            setGrades(data.grades)
          } else {
            toast({
              title: "Erreur",
              description: data.error || "Impossible de charger les étudiants",
              variant: "destructive",
            })
          }
        } catch (error) {
          toast({
            title: "Erreur",
            description: "Une erreur est survenue lors du chargement des étudiants",
            variant: "destructive",
          })
        } finally {
          setLoading(false)
        }
      }

      fetchCourseStudents()
    }
  }, [selectedCourse, selectedSemester, toast])

  // Filtrer les étudiants en fonction du terme de recherche
  const filteredGrades = grades.filter(
    (grade) =>
      grade.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || grade.studentMatricule.includes(searchTerm),
  )

  // Obtenir le cours sélectionné
  const currentCourse = courses.find((course) => course.id === selectedCourse)

  // Gérer la mise à jour des notes
  const handleGradeChange = (studentId: string, type: "cc" | "exam", value: string) => {
    const numValue = value === "" ? null : Number.parseFloat(value)

    if (numValue !== null && (isNaN(numValue) || numValue < 0 || numValue > 20)) {
      return // Ignorer les valeurs invalides
    }

    setGrades((prev) =>
      prev.map((grade) => {
        if (grade.studentId === studentId) {
          const updatedGrade = { ...grade, [type]: numValue }

          // Recalculer la note finale si les deux notes sont présentes
          if (type === "cc" && updatedGrade.exam !== null) {
            updatedGrade.final = numValue !== null ? numValue * 0.4 + updatedGrade.exam * 0.6 : null
          } else if (type === "exam" && updatedGrade.cc !== null) {
            updatedGrade.final = numValue !== null ? updatedGrade.cc * 0.4 + numValue * 0.6 : null
          }

          return updatedGrade
        }
        return grade
      }),
    )
  }

  // Sauvegarder les notes
  const saveGrades = async () => {
    try {
      // Pour chaque note modifiée, envoyer une requête de mise à jour
      const updatePromises = grades.map((grade) =>
        fetch("/api/grades/update", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courseId: selectedCourse,
            studentId: grade.studentId,
            semester: Number.parseInt(selectedSemester),
            field: "cc",
            value: grade.cc,
          }),
        }).then(() =>
          fetch("/api/grades/update", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              courseId: selectedCourse,
              studentId: grade.studentId,
              semester: Number.parseInt(selectedSemester),
              field: "exam",
              value: grade.exam,
            }),
          }),
        ),
      )

      await Promise.all(updatePromises)

      setEditingGrades(false)
      toast({
        title: "Notes sauvegardées",
        description: "Les notes ont été enregistrées avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde des notes",
        variant: "destructive",
      })
    }
  }

  // Calculer les statistiques
  const calculateStats = () => {
    if (grades.length === 0) return { average: 0, max: 0, min: 0, passing: 0 }

    const finalGrades = grades.filter((g) => g.final !== null).map((g) => g.final as number)
    if (finalGrades.length === 0) return { average: 0, max: 0, min: 0, passing: 0 }

    const sum = finalGrades.reduce((a, b) => a + b, 0)
    const average = sum / finalGrades.length
    const max = Math.max(...finalGrades)
    const min = Math.min(...finalGrades)
    const passing = finalGrades.filter((g) => g >= 10).length

    return { average, max, min, passing }
  }

  const stats = calculateStats()

  if (loading && courses.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-yellow-50">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-700 border-t-transparent"></div>
          <p className="text-blue-700">Chargement des données...</p>
        </div>
      </div>
    )
  }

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
              Connecté en tant que: {professor?.name || "Professeur"}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Mes Cours</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[400px] overflow-y-auto">
              <div className="space-y-2">
                {courses.map((course) => (
                  <Button
                    key={course.id}
                    variant={selectedCourse === course.id ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCourse(course.id)}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div>
                        <div className="font-medium">{course.name}</div>
                        <div className="text-xs text-muted-foreground">{course.code}</div>
                      </div>
                      <div className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        {course.students}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{currentCourse ? currentCourse.name : "Sélectionnez un cours"}</CardTitle>
                {currentCourse && (
                  <p className="text-sm text-muted-foreground">
                    {currentCourse.code} • {currentCourse.level}ème Année • {currentCourse.department} •{" "}
                    {currentCourse.credits} crédits
                  </p>
                )}
              </div>
              {currentCourse && (
                <div className="flex gap-2">
                  {editingGrades ? (
                    <>
                      <Button size="sm" onClick={saveGrades} className="bg-green-600 hover:bg-green-700">
                        <Save className="mr-2 h-4 w-4" />
                        Sauvegarder
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingGrades(false)}>
                        <X className="mr-2 h-4 w-4" />
                        Annuler
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={() => setEditingGrades(true)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier les notes
                    </Button>
                  )}
                </div>
              )}
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex h-[300px] items-center justify-center">
                  <div className="text-center">
                    <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-700 border-t-transparent"></div>
                    <p className="text-sm text-blue-700">Chargement des étudiants...</p>
                  </div>
                </div>
              ) : currentCourse ? (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex w-full max-w-sm items-center space-x-2">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Rechercher un étudiant..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Semestre:</span>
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

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]">#</TableHead>
                          <TableHead>Matricule</TableHead>
                          <TableHead>Nom & Prénom</TableHead>
                          <TableHead className="text-center">CC (40%)</TableHead>
                          <TableHead className="text-center">Examen (60%)</TableHead>
                          <TableHead className="text-center">Note Finale</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGrades.length > 0 ? (
                          filteredGrades.map((grade, index) => (
                            <TableRow key={grade.studentId}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell className="font-medium">{grade.studentMatricule}</TableCell>
                              <TableCell>{grade.studentName}</TableCell>
                              <TableCell className="text-center">
                                {editingGrades ? (
                                  <Input
                                    type="number"
                                    min="0"
                                    max="20"
                                    step="0.25"
                                    value={grade.cc !== null ? grade.cc : ""}
                                    onChange={(e) => handleGradeChange(grade.studentId, "cc", e.target.value)}
                                    className="h-8 w-20 text-center"
                                  />
                                ) : (
                                  <span>{grade.cc !== null ? grade.cc.toFixed(2) : "-"}/20</span>
                                )}
                              </TableCell>
                              <TableCell className="text-center">
                                {editingGrades ? (
                                  <Input
                                    type="number"
                                    min="0"
                                    max="20"
                                    step="0.25"
                                    value={grade.exam !== null ? grade.exam : ""}
                                    onChange={(e) => handleGradeChange(grade.studentId, "exam", e.target.value)}
                                    className="h-8 w-20 text-center"
                                  />
                                ) : (
                                  <span>{grade.exam !== null ? grade.exam.toFixed(2) : "-"}/20</span>
                                )}
                              </TableCell>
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
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                              Aucun étudiant trouvé.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Moyenne de la classe</p>
                          <p
                            className={`text-2xl font-bold ${
                              stats.average >= 14
                                ? "text-green-600"
                                : stats.average >= 10
                                  ? "text-blue-600"
                                  : "text-red-600"
                            }`}
                          >
                            {stats.average.toFixed(2)}/20
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Note la plus haute</p>
                          <p className="text-2xl font-bold text-green-600">{stats.max.toFixed(2)}/20</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Note la plus basse</p>
                          <p className="text-2xl font-bold text-red-600">{stats.min.toFixed(2)}/20</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-500">Taux de réussite</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {Math.round((stats.passing / grades.length) * 100)}%
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <div className="flex h-[300px] items-center justify-center">
                  <p className="text-muted-foreground">Veuillez sélectionner un cours pour voir les étudiants.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="students">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="students">
              <Users className="mr-2 h-4 w-4" />
              Étudiants
            </TabsTrigger>
            <TabsTrigger value="courses">
              <BookOpen className="mr-2 h-4 w-4" />
              Cours
            </TabsTrigger>
            <TabsTrigger value="stats">
              <GraduationCap className="mr-2 h-4 w-4" />
              Statistiques
            </TabsTrigger>
            <TabsTrigger value="profile">
              <UserCircle className="mr-2 h-4 w-4" />
              Mon Profil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Liste des Étudiants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input type="text" />
                  <Input
                    type="text"
                    placeholder="Rechercher un étudiant par nom ou matricule..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-sm"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]"></TableHead>
                        <TableHead>Matricule</TableHead>
                        <TableHead>Nom & Prénom</TableHead>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Filière</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.length > 0 ? (
                        students
                          .filter(
                            (student) =>
                              `${student.firstName} ${student.lastName}`
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase()) || student.matricule.includes(searchTerm),
                          )
                          .map((student) => (
                            <TableRow key={student.id}>
                              <TableCell>
                                <Image
                                  src={student.photo || "/placeholder.svg"}
                                  alt={`${student.firstName} ${student.lastName}`}
                                  width={30}
                                  height={30}
                                  className="h-[30px] w-[30px] rounded-full object-cover"
                                />
                              </TableCell>
                              <TableCell className="font-medium">{student.matricule}</TableCell>
                              <TableCell>
                                {student.firstName} {student.lastName}
                              </TableCell>
                              <TableCell>{student.level}ème Année</TableCell>
                              <TableCell>{student.department}</TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm">
                                  Voir détails
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="h-24 text-center">
                            Aucun étudiant trouvé.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>Mes Cours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-blue-700">{course.name}</h3>
                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                          {course.code}
                        </span>
                      </div>
                      <div className="mb-4 space-y-1 text-sm text-gray-500">
                        <p>Niveau: {course.level}ème Année</p>
                        <p>Filière: {course.department}</p>
                        <p>Crédits: {course.credits}</p>
                        <p>Étudiants: {course.students}</p>
                      </div>
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => setSelectedCourse(course.id)}
                          className="bg-blue-700 hover:bg-blue-800"
                        >
                          Gérer les notes
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques des Cours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Total des Cours</p>
                        <p className="text-2xl font-bold text-blue-600">{courses.length}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Total des Étudiants</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {courses.reduce((sum, course) => sum + course.students, 0)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Moyenne Générale</p>
                        <p className="text-2xl font-bold text-green-600">14.2/20</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-sm text-gray-500">Taux de Réussite</p>
                        <p className="text-2xl font-bold text-green-600">85%</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="mb-4 text-lg font-semibold">Performance par Cours</h3>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Cours</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead className="text-center">Étudiants</TableHead>
                            <TableHead className="text-center">Moyenne</TableHead>
                            <TableHead className="text-center">Taux de Réussite</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {courses.map((course) => (
                            <TableRow key={course.id}>
                              <TableCell className="font-medium">{course.name}</TableCell>
                              <TableCell>{course.code}</TableCell>
                              <TableCell className="text-center">{course.students}</TableCell>
                              <TableCell className="text-center">
                                <span
                                  className={
                                    Math.random() * 5 + 10 >= 14
                                      ? "text-green-600"
                                      : Math.random() * 5 + 10 >= 10
                                        ? "text-blue-500"
                                        : "text-red-500"
                                  }
                                >
                                  {(Math.random() * 5 + 10).toFixed(2)}/20
                                </span>
                              </TableCell>
                              <TableCell className="text-center">{Math.floor(Math.random() * 30 + 70)}%</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-4 text-lg font-semibold">Performance par Filière</h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h4 className="mb-3 font-medium">Informatique</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="mb-1 flex justify-between text-sm">
                              <span>Moyenne</span>
                              <span className="font-medium text-green-600">15.2/20</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                              <div className="h-full bg-green-500" style={{ width: "76%" }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="mb-1 flex justify-between text-sm">
                              <span>Taux de Réussite</span>
                              <span className="font-medium text-green-600">92%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                              <div className="h-full bg-green-500" style={{ width: "92%" }}></div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                        <h4 className="mb-3 font-medium">Marketing</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="mb-1 flex justify-between text-sm">
                              <span>Moyenne</span>
                              <span className="font-medium text-blue-600">13.8/20</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                              <div className="h-full bg-blue-500" style={{ width: "69%" }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="mb-1 flex justify-between text-sm">
                              <span>Taux de Réussite</span>
                              <span className="font-medium text-blue-600">85%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                              <div className="h-full bg-blue-500" style={{ width: "85%" }}></div>
                            </div>
                          </div>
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
                <CardTitle>Mon Profil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <div className="mb-6 flex flex-col items-center">
                      <div className="mb-4 overflow-hidden rounded-full">
                        <Image
                          src={professor?.photo || "/placeholder.svg?height=150&width=150"}
                          alt="Photo de profil"
                          width={150}
                          height={150}
                          className="h-[150px] w-[150px] rounded-full object-cover"
                        />
                      </div>
                      <h3 className="mb-1 text-xl font-bold">{professor?.name || "Professeur"}</h3>
                      <p className="text-gray-500">Professeur de {professor?.department || "Département"}</p>
                    </div>

                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <div>
                        <h3 className="mb-2 font-semibold">Informations Personnelles</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between rounded-md bg-gray-50 p-2">
                            <span className="font-medium">Email:</span>
                            <span>{professor?.email || "email@pigier-ci.com"}</span>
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
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-2 font-semibold">Informations Professionnelles</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Département:</span>
                          <span>{professor?.department || "Département"}</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Spécialité:</span>
                          <span>Développement Web, Bases de données</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Ancienneté:</span>
                          <span>5 ans</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Statut:</span>
                          <span className="text-green-600">Actif</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                      <h3 className="mb-2 font-semibold">Statistiques d'Enseignement</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Cours enseignés:</span>
                          <span>{courses.length}</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Total d'étudiants:</span>
                          <span>{courses.reduce((sum, course) => sum + course.students, 0)}</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Moyenne des notes:</span>
                          <span className="text-green-600">14.2/20</span>
                        </div>
                        <div className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="font-medium">Taux de réussite moyen:</span>
                          <span className="text-green-600">85%</span>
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

