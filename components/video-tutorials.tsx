"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Clock, User, ChevronLeft, ChevronRight } from 'lucide-react'
import { AspectRatio } from "@/components/ui/aspect-ratio"
import Image from "next/image"
import { PlayCircle } from 'lucide-react'

interface VideoTutorial {
  id: string
  title: string
  description: string
  youtubeId: string // Only the ID part of the YouTube URL
  thumbnailUrl?: string // Optional custom thumbnail
}

interface VideoTutorialsProps {
  tutorials: VideoTutorial[]
}

const levelColors = {
  Iniciante: "bg-green-100 text-green-700",
  Intermediário: "bg-yellow-100 text-yellow-700",
  Avançado: "bg-red-100 text-red-700",
}

export function VideoTutorials({ tutorials }: VideoTutorialsProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedTutorial, setSelectedTutorial] = useState<VideoTutorial | null>(null)

  const itemsPerPage = 3
  const totalPages = Math.ceil(tutorials.length / itemsPerPage)
  const currentTutorials = tutorials.slice(currentIndex, currentIndex + itemsPerPage)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + itemsPerPage >= tutorials.length ? 0 : prev + itemsPerPage))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev - itemsPerPage < 0 ? Math.max(0, tutorials.length - itemsPerPage) : prev - itemsPerPage,
    )
  }

  const handlePlayTutorial = (tutorial: VideoTutorial) => {
    setSelectedTutorial(tutorial)
    // Aqui você implementaria a lógica para reproduzir o vídeo
    console.log("Reproduzindo tutorial:", tutorial.title)
  }

  return (
    <div className="space-y-4">
      {/* Navigation Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 bg-red-600 rounded-lg shadow-md">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current" xmlns="http://www.w3.org/2000/svg">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-700">Tutoriais em Vídeo</span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className="hover:bg-blue-50 bg-transparent border-gray-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={nextSlide}
            disabled={currentIndex + itemsPerPage >= tutorials.length}
            className="hover:bg-blue-50 border-gray-200"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Horizontally Scrollable Tutorials Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {currentTutorials.map((tutorial) => (
          <Card key={tutorial.id} className="overflow-hidden">
            <CardHeader className="p-0">
              <div className="relative w-full">
                <AspectRatio ratio={16 / 9}>
                  <Image
                    src={tutorial.thumbnailUrl || `/placeholder.svg?height=360&width=640&query=${encodeURIComponent(tutorial.title)}`}
                    alt={`Thumbnail for ${tutorial.title}`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors">
                    <PlayCircle className="h-12 w-12 text-white opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                </AspectRatio>
                <a
                  href={`https://www.youtube.com/watch?v=${tutorial.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 z-10"
                  aria-label={`Assistir ${tutorial.title} no YouTube`}
                >
                  <span className="sr-only">Assistir vídeo</span>
                </a>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <CardTitle className="text-lg font-semibold mb-2">{tutorial.title}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground line-clamp-2">
                {tutorial.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Progress Indicators */}
      <div className="flex justify-center gap-2">
        {Array.from({ length: totalPages }).map((_, index) => (
          <button
            key={index}
            className={`w-2 h-2 rounded-full transition-colors duration-200 ${
              Math.floor(currentIndex / itemsPerPage) === index ? "bg-blue-600" : "bg-gray-300 hover:bg-gray-400"
            }`}
            onClick={() => setCurrentIndex(index * itemsPerPage)}
          />
        ))}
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
