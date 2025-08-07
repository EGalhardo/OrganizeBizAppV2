import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import Image from "next/image"
import { PlayCircle } from 'lucide-react'

interface VideoTutorial {
  id: string
  title: string
  description: string
  youtubeId: string // Only the ID part of the
