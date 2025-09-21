"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Clock, User } from "lucide-react"

interface Tutorial {
  id: number
  title: string
  description: string
  duration: string
  instructor: string
  level: "Iniciante" | "Intermediário" | "Avançado"
  thumbnail: string
  category: string
}

const tutorials: Tutorial[] = [
  {
    id: 1,
    title: "Introdução ao OrganizeBiz",
    description: "Aprenda os conceitos básicos e como navegar pela plataforma",
    duration: "8:45",
    instructor: "João Silva",
    level: "Iniciante",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Básico",
  },
  {
    id: 2,
    title: "Gestão de Caixa",
    description: "Como registrar receitas e despesas de forma eficiente",
    duration: "12:30",
    instructor: "Maria Santos",
    level: "Iniciante",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Caixa",
  },
  {
    id: 3,
    title: "Controle de Estoque",
    description: "Gerencie seu inventário e produtos com facilidade",
    duration: "15:20",
    instructor: "Pedro Costa",
    level: "Intermediário",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Estoque",
  },
  {
    id: 4,
    title: "Relatórios Avançados",
    description: "Crie relatórios detalhados para análise de negócio",
    duration: "18:15",
    instructor: "Ana Oliveira",
    level: "Avançado",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Relatórios",
  },
  {
    id: 5,
    title: "Gestão de Clientes",
    description: "Organize e acompanhe sua base de clientes",
    duration: "10:45",
    instructor: "Carlos Lima",
    level: "Intermediário",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Clientes",
  },
  {
    id: 6,
    title: "Configurações Avançadas",
    description: "Personalize o sistema de acordo com suas necessidades",
    duration: "14:30",
    instructor: "Lucia Ferreira",
    level: "Avançado",
    thumbnail: "/placeholder.svg?height=200&width=300",
    category: "Configuração",
  },
]

const levelColors = {
  Iniciante: "bg-green-100 text-green-700",
  Intermediário: "bg-yellow-100 text-yellow-700",
  Avançado: "bg-red-100 text-red-700",
}

export function VideoTutorials() {
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null)

  const handlePlayTutorial = (tutorial: Tutorial) => {
    setSelectedTutorial(tutorial)
    // Aqui você implementaria a lógica para reproduzir o vídeo
    console.log("Reproduzindo tutorial:", tutorial.title)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-8 h-8 bg-red-600 rounded-lg shadow-md">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current" xmlns="http://www.w3.org/2000/svg">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </div>
        <span className="text-sm font-medium text-gray-700">Tutoriais em Vídeo</span>
      </div>

      {/* Horizontally Scrollable Tutorials Grid */}
      <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <div className="flex gap-4 w-max">
          {tutorials.map((tutorial) => (
            <Card
              key={tutorial.id}
              className="cursor-pointer border hover:shadow-lg hover:scale-105 transition-all duration-300 flex-shrink-0 w-80"
              style={{ borderColor: "#D1D5DB" }}
              onClick={() => handlePlayTutorial(tutorial)}
            >
              <CardContent className="p-0">
                {/* Thumbnail */}
                <div className="relative">
                  <img
                    src={"/images/youtube-thumbnail.jpg"} // Updated to use the new YouTube logo image
                    alt={tutorial.title}
                    className="w-full h-40 object-cover rounded-t-lg"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-t-lg">
                    <div className="w-16 h-16 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-blue-600 ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge className={levelColors[tutorial.level]}>{tutorial.level}</Badge>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                    {tutorial.duration}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {tutorial.category}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{tutorial.title}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{tutorial.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>{tutorial.instructor}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{tutorial.duration}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Selected Tutorial Info */}
      {selectedTutorial && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border" style={{ borderColor: "#D1D5DB" }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <Play className="w-6 h-6 text-white ml-1" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-800">Reproduzindo:</h4>
              <p className="text-blue-600">{selectedTutorial.title}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
