"use client"

import type React from "react"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ImageIcon, Loader2, CheckCircle, XCircle } from "lucide-react"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

interface ProfileImageUploaderProps {
  onUploadComplete: (url: string) => void
  onUploadError: (error: string) => void
}

export function ProfileImageUploader({ onUploadComplete, onUploadError }: ProfileImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      setUploadStatus("error")
      setStatusMessage("Apenas arquivos JPG, PNG e WebP são permitidos")
      onUploadError("Tipo de arquivo não permitido")
      return
    }

    // Validar tamanho (5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB em bytes
    if (file.size > maxSize) {
      setUploadStatus("error")
      setStatusMessage("Arquivo muito grande. Máximo 5MB")
      onUploadError("Arquivo muito grande")
      return
    }

    setIsUploading(true)
    setUploadStatus("idle")
    setStatusMessage("Enviando...")

    try {
      // Gerar nome único para o arquivo
      const timestamp = Date.now()
      const randomId = Math.random().toString(36).substring(2, 15)
      const fileExtension = file.name.split(".").pop()
      const fileName = `profile-${timestamp}-${randomId}.${fileExtension}`

      // Upload para o bucket profile-image-url
      const { data, error } = await supabase.storage.from("profile-image-url").upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        throw error
      }

      // Obter URL pública
      const { data: publicUrlData } = supabase.storage.from("profile-image-url").getPublicUrl(fileName)

      const publicUrl = publicUrlData.publicUrl

      setUploadStatus("success")
      setStatusMessage("Upload concluído com sucesso!")
      onUploadComplete(publicUrl)
    } catch (error: any) {
      console.error("Erro no upload:", error)
      setUploadStatus("error")
      setStatusMessage(error.message || "Erro ao fazer upload")
      onUploadError(error.message || "Erro ao fazer upload")
    } finally {
      setIsUploading(false)
    }
  }

  const getStatusIcon = () => {
    if (isUploading) {
      return <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500 animate-spin" />
    }
    if (uploadStatus === "success") {
      return <CheckCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
    }
    if (uploadStatus === "error") {
      return <XCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
    }
    return <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
  }

  return (
    <div>
      <Label htmlFor="profile-picture">Foto de Perfil</Label>
      <div className="relative mt-1">
        {getStatusIcon()}
        <Input
          id="profile-picture"
          name="profile-picture"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={isUploading}
          className={`pl-10 text-sm border-[#E5E7EB] ${
            uploadStatus === "success"
              ? "border-green-500 focus:border-green-500"
              : uploadStatus === "error"
                ? "border-red-500 focus:border-red-500"
                : ""
          }`}
        />
      </div>
      {statusMessage && (
        <p
          className={`mt-1 text-xs ${
            uploadStatus === "success" ? "text-green-600" : uploadStatus === "error" ? "text-red-600" : "text-blue-600"
          }`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  )
}
