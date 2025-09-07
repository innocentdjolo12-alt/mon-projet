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
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Users, BookOpen, School, BarChart3, Settings, Building2, PlusCircle, Search } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"

// Types
interface Professor {
  id: string
  name: string
  email: string
  department: string
  courses: number
  photo: string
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

interface Course {
  id: string
  code: string
  name: string
  level: number
  department: string
  credits: number
  professor: string
  students: number
}

export default function AdminDashboard() {
  const { toast } = useToast()
  const [professors, setProfessors] = useState<Professor[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedLevel, setSelectedLevel] = useState<string>("all")

  // Charger les données administratives
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await fetch("/api/admin/data")
        const data = await response.json()

        if (data.success) {
          setProfessors(data.data.professors)
          setStudents(data.data.students)
          setCourses(data.data.courses)
        } else {
          toast({
            title: "Erreur",
            description: data.error || "Impossible de charger les données",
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

    fetchAdminData()
  }, [toast])

  // Filtrer les étudiants en fonction des critères
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.matricule.includes(searchTerm)

    const matchesDepartment = selectedDepartment === "all" || student.department === selectedDepartment
    const matchesLevel = selectedLevel === "all" || student.level === Number.parseInt(selectedLevel)

    return matchesSearch && matchesDepartment && matchesLevel
  })

  // Filtrer les professeurs en fonction du terme de recherche
  const filteredProfessors = professors.filter(
    (professor) =>
      professor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      professor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      professor.department.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Filtrer les cours en fonction du terme de recherche
  const filteredCourses = courses.filter(
    (course) =>
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.professor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Calculer les statistiques
  const stats = {
    totalStudents: students.length,
    totalProfessors: professors.length,
    totalCourses: courses.length,
    departmentCounts: {
      Informatique: students.filter((s) => s.department === "Informatique").length,
      Marketing: students.filter((s) => s.department === "Marketing").length,
      Finance: students.filter((s) => s.department === "Finance").length,
      "Assistant de Direction": students.filter((s) => s.department === "Assistant de Direction").length,
    },
    levelCounts: {
      1: students.filter((s) => s.level === 1).length,
      2: students.filter((s) => s.level === 2).length,
      3: students.filter((s) => s.level === 3).length,
    },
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
            <span className="hidden text-sm md:inline-block">Connecté en tant que: Administrateur</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-sm text-gray-500">Total Étudiants</p>
                <p className="text-3xl font-bold text-blue-700">{stats.totalStudents}</p>
              </div>
              <div className="rounded-full bg-blue-100 p-3 text-blue-700">
                <Users className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-sm text-gray-500">Total Professeurs</p>
                <p className="text-3xl font-bold text-blue-700">{stats.totalProfessors}</p>
              </div>
              <div className="rounded-full bg-green-100 p-3 text-green-700">
                <School className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-sm text-gray-500">Total Cours</p>
                <p className="text-3xl font-bold text-blue-700">{stats.totalCourses}</p>
              </div>
              <div className="rounded-full bg-yellow-100 p-3 text-yellow-700">
                <BookOpen className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-sm text-gray-500">Filières</p>
                <p className="text-3xl font-bold text-blue-700">4</p>
              </div>
              <div className="rounded-full bg-purple-100 p-3 text-purple-700">
                <Building2 className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="students">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="students">
              <Users className="mr-2 h-4 w-4" />
              Étudiants
            </TabsTrigger>
            <TabsTrigger value="professors">
              <School className="mr-2 h-4 w-4" />
              Professeurs
            </TabsTrigger>
            <TabsTrigger value="courses">
              <BookOpen className="mr-2 h-4 w-4" />
              Cours
            </TabsTrigger>
            <TabsTrigger value="stats">
              <BarChart3 className="mr-2 h-4 w-4" />
              Statistiques
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Paramètres
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Gestion des Étudiants</CardTitle>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Ajouter un étudiant
                </Button>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                  <div className="flex flex-wrap gap-2">
                    <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filière" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toutes les filières</SelectItem>
                        <SelectItem value="Informatique">Informatique</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Assistant de Direction">Assistant de Direction</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Niveau" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous les niveaux</SelectItem>
                        <SelectItem value="1">1ère Année</SelectItem>
                        <SelectItem value="2">2ème Année</SelectItem>
                        <SelectItem value="3">3ème Année</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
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
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map((student) => (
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
                              <Button variant="ghost" size="sm" className="mr-1">
                                Modifier
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                                Supprimer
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

          <TabsContent value="professors">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Gestion des Professeurs</CardTitle>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Ajouter un professeur
                </Button>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Rechercher un professeur..."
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
                        <TableHead>Nom</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Département</TableHead>
                        <TableHead className="text-center">Cours</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProfessors.length > 0 ? (
                        filteredProfessors.map((professor) => (
                          <TableRow key={professor.id}>
                            <TableCell>
                              <Image
                                src={professor.photo || "/placeholder.svg"}
                                alt={professor.name}
                                width={30}
                                height={30}
                                className="h-[30px] w-[30px] rounded-full object-cover"
                              />
                            </TableCell>
                            <TableCell className="font-medium">{professor.name}</TableCell>
                            <TableCell>{professor.email}</TableCell>
                            <TableCell>{professor.department}</TableCell>
                            <TableCell className="text-center">{professor.courses}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" className="mr-1">
                                Modifier
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                                Supprimer
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="h-24 text-center">
                            Aucun professeur trouvé.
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
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Gestion des Cours</CardTitle>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Ajouter un cours
                </Button>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Rechercher un cours..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-sm"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Nom du Cours</TableHead>
                        <TableHead>Niveau</TableHead>
                        <TableHead>Filière</TableHead>
                        <TableHead>Professeur</TableHead>
                        <TableHead className="text-center">Crédits</TableHead>
                        <TableHead className="text-center">Étudiants</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCourses.length > 0 ? (
                        filteredCourses.map((course) => (
                          <TableRow key={course.id}>
                            <TableCell className="font-medium">{course.code}</TableCell>
                            <TableCell>{course.name}</TableCell>
                            <TableCell>{course.level}ème Année</TableCell>
                            <TableCell>{course.department}</TableCell>
                            <TableCell>{course.professor}</TableCell>
                            <TableCell className="text-center">{course.credits}</TableCell>
                            <TableCell className="text-center">{course.students}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" className="mr-1">
                                Modifier
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                                Supprimer
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={8} className="h-24 text-center">
                            Aucun cours trouvé.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques Générales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <h3 className="mb-4 text-lg font-semibold">Répartition par Filière</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Informatique</span>
                          <span className="font-medium">{stats.departmentCounts.Informatique} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-blue-500"
                            style={{ width: `${(stats.departmentCounts.Informatique / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Marketing</span>
                          <span className="font-medium">{stats.departmentCounts.Marketing} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-green-500"
                            style={{ width: `${(stats.departmentCounts.Marketing / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Finance</span>
                          <span className="font-medium">{stats.departmentCounts.Finance} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-yellow-500"
                            style={{ width: `${(stats.departmentCounts.Finance / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>Assistant de Direction</span>
                          <span className="font-medium">
                            {stats.departmentCounts["Assistant de Direction"]} étudiants
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-purple-500"
                            style={{
                              width: `${(stats.departmentCounts["Assistant de Direction"] / stats.totalStudents) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-4 text-lg font-semibold">Répartition par Niveau</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>1ère Année</span>
                          <span className="font-medium">{stats.levelCounts[1]} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-blue-500"
                            style={{ width: `${(stats.levelCounts[1] / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>2ème Année</span>
                          <span className="font-medium">{stats.levelCounts[2]} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-green-500"
                            style={{ width: `${(stats.levelCounts[2] / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>3ème Année</span>
                          <span className="font-medium">{stats.levelCounts[3]} étudiants</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-yellow-500"
                            style={{ width: `${(stats.levelCounts[3] / stats.totalStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Académique</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Taux de réussite global</span>
                            <span className="font-medium text-green-600">85%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div className="h-full bg-green-500" style={{ width: "85%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Moyenne générale</span>
                            <span className="font-medium text-blue-600">13.8/20</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div className="h-full bg-blue-500" style={{ width: "69%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Taux d'assiduité</span>
                            <span className="font-medium text-green-600">92%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div className="h-full bg-green-500" style={{ width: "92%" }}></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Répartition des Cours</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Informatique</span>
                            <span className="font-medium">
                              {courses.filter((c) => c.department === "Informatique").length} cours
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full bg-blue-500"
                              style={{
                                width: `${(courses.filter((c) => c.department === "Informatique").length / courses.length) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Marketing</span>
                            <span className="font-medium">
                              {courses.filter((c) => c.department === "Marketing").length} cours
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full bg-green-500"
                              style={{
                                width: `${(courses.filter((c) => c.department === "Marketing").length / courses.length) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Finance</span>
                            <span className="font-medium">
                              {courses.filter((c) => c.department === "Finance").length} cours
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full bg-yellow-500"
                              style={{
                                width: `${(courses.filter((c) => c.department === "Finance").length / courses.length) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>Assistant de Direction</span>
                            <span className="font-medium">
                              {courses.filter((c) => c.department === "Assistant de Direction").length} cours
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full bg-purple-500"
                              style={{
                                width: `${(courses.filter((c) => c.department === "Assistant de Direction").length / courses.length) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres du Système</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-6">
                    <div>
                      <h3 className="mb-4 text-lg font-semibold">Informations de l'École</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="school-name">Nom de l'École</Label>
                          <Input id="school-name" defaultValue="Pigier Côte d'Ivoire" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="school-address">Adresse</Label>
                          <Input id="school-address" defaultValue="Abidjan, Côte d'Ivoire" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="school-email">Email</Label>
                          <Input id="school-email" defaultValue="contact@pigier-ci.com" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="school-phone">Téléphone</Label>
                          <Input id="school-phone" defaultValue="+225 XX XX XX XX" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-4 text-lg font-semibold">Année Académique</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="academic-year">Année Académique Actuelle</Label>
                          <Input id="academic-year" defaultValue="2023-2024" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="current-semester">Semestre Actuel</Label>
                          <Select defaultValue="1">
                            <SelectTrigger id="current-semester">
                              <SelectValue placeholder="Semestre" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Semestre 1</SelectItem>
                              <SelectItem value="2">Semestre 2</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="mb-4 text-lg font-semibold">Paramètres du Système de Notes</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="cc-weight">Poids du Contrôle Continu (%)</Label>
                          <Input id="cc-weight" type="number" defaultValue="40" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="exam-weight">Poids de l'Examen (%)</Label>
                          <Input id="exam-weight" type="number" defaultValue="60" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="passing-grade">Note de Passage</Label>
                          <Input id="passing-grade" type="number" defaultValue="10" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-4 text-lg font-semibold">Sécurité</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="admin-email">Email Administrateur</Label>
                          <Input id="admin-email" defaultValue="admin@pigier-ci.com" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="admin-password">Mot de Passe Administrateur</Label>
                          <Input id="admin-password" type="password" defaultValue="********" />
                        </div>
                        <Button className="w-full">Changer le mot de passe</Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-2">
                  <Button variant="outline">Annuler</Button>
                  <Button>Sauvegarder les paramètres</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

