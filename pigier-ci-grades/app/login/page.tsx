"use client"

import type React from "react"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const defaultRole = searchParams.get("role") || "student"

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (role: string) => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.identifier,
          password: formData.password,
          role,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Connexion réussie",
          description: `Bienvenue sur votre espace ${role}`,
        })

        // Redirection vers le tableau de bord approprié
        if (role === "student") {
          router.push(`/student-dashboard/${formData.identifier}`)
        } else if (role === "professor") {
          router.push("/professor-dashboard")
        } else if (role === "admin") {
          router.push("/admin-dashboard")
        }
      } else {
        toast({
          title: "Erreur de connexion",
          description: data.error || "Identifiants incorrects",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Erreur de connexion",
        description: "Une erreur est survenue lors de la connexion",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-yellow-100 to-white">
      <header className="bg-yellow-300 py-4">
        <div className="container">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/images-K2bpDOy25WGPAyZtQzna3kBdQkE2No.png"
              alt="Pigier Côte d'Ivoire Logo"
              width={60}
              height={60}
              className="rounded-md"
            />
            <h1 className="text-xl font-bold text-blue-700">Pigier Côte d'Ivoire</h1>
          </Link>
        </div>
      </header>

      <main className="container flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-md rounded-lg border border-blue-100 bg-white p-8 shadow-lg">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-blue-700">Connexion</h2>
            <p className="text-gray-600">Accédez à votre espace personnel</p>
          </div>

          <Tabs defaultValue={defaultRole} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="student">Étudiant</TabsTrigger>
              <TabsTrigger value="professor">Professeur</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="student">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSubmit("student")
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="student-id">Numéro Matricule</Label>
                  <Input
                    id="student-id"
                    name="identifier"
                    placeholder="Ex: 0072769"
                    value={formData.identifier}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Mot de passe</Label>
                  <Input
                    id="student-password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isLoading}>
                  {isLoading ? "Connexion en cours..." : "Se connecter"}
                </Button>
                <div className="text-center text-sm text-gray-500">
                  <p>Exemple: matricule 0072769, mot de passe 1234</p>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="professor">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSubmit("professor")
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="professor-username">Nom d'utilisateur</Label>
                  <Input
                    id="professor-username"
                    name="identifier"
                    placeholder="Ex: prof1"
                    value={formData.identifier}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="professor-password">Mot de passe</Label>
                  <Input
                    id="professor-password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isLoading}>
                  {isLoading ? "Connexion en cours..." : "Se connecter"}
                </Button>
                <div className="text-center text-sm text-gray-500">
                  <p>Exemple: utilisateur prof1, mot de passe 1234</p>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="admin">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSubmit("admin")
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="admin-username">Nom d'utilisateur</Label>
                  <Input
                    id="admin-username"
                    name="identifier"
                    placeholder="Ex: admin1"
                    value={formData.identifier}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Mot de passe</Label>
                  <Input
                    id="admin-password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isLoading}>
                  {isLoading ? "Connexion en cours..." : "Se connecter"}
                </Button>
                <div className="text-center text-sm text-gray-500">
                  <p>Exemple: utilisateur admin1, mot de passe 1234</p>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

