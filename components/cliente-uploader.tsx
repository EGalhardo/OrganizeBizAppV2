"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

interface ClienteUploaderProps {
  onUploadComplete: (url: string) => void
  currentUrl?: string
}

export function ClienteUploader({ onUploadComplete, currentUrl }: ClienteUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const [fileName, setFileName] = useState<string>("")
  const { toast } = useToast()

  const validateFile = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (!allowedTypes.includes(file.type)) {
      return "Apenas arquivos JPG, PNG e WebP são permitidos"
    }

    if (file.size > maxSize) {
      return "O arquivo deve ter no máximo 5MB"
    }

    return null
  }

  const generateUniqueFileName = (originalName: string): string => {
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(2, 15)
    const extension = originalName.split(".").pop()
    return `cliente-${timestamp}-${randomId}.${extension}`
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar arquivo
    const validationError = validateFile(file)
    if (validationError) {
      toast({
        title: "Erro na validação",
        description: validationError,
        variant: "destructive",
      })
      setUploadStatus("error")
      return
    }

    setIsUploading(true)
    setUploadStatus("idle")
    setFileName(file.name)

    try {
      // Gerar nome único
      const uniqueFileName = generateUniqueFileName(file.name)

      // Fazer upload para o Supabase Storage
      const { data, error } = await supabase.storage.from("produtos").upload(uniqueFileName, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        throw error
      }

      // Obter URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from("produtos").getPublicUrl(uniqueFileName)

      // Notificar sucesso
      setUploadStatus("success")
      onUploadComplete(publicUrl)

      toast({
        title: "Upload realizado com sucesso!",
        description: "A imagem foi enviada para o servidor.",
      })
    } catch (error) {
      console.error("Erro no upload:", error)
      setUploadStatus("error")

      toast({
        title: "Erro no upload",
        description: "Não foi possível enviar a imagem. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    setUploadStatus("idle")
    setFileName("")
    onUploadComplete("")
  }

  const getStatusIcon = () => {
    if (isUploading) {
      return <Loader2 className="w-5 h-5 animate-spin" />
    }

    switch (uploadStatus) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Upload className="w-5 h-5" />
    }
  }

  const getStatusText = () => {
    if (isUploading) {
      return "Enviando..."
    }

    switch (uploadStatus) {
      case "success":
        return "Enviado com sucesso"
      case "error":
        return "Erro no envio"
      default:
        return "Escolher Foto"
    }
  }

  const getButtonVariant = () => {
    switch (uploadStatus) {
      case "success":
        return "default"
      case "error":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <div className="space-y-3">
      <Label htmlFor="cliente-foto" className="text-sm font-semibold text-gray-800">
        Foto do Cliente
      </Label>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Input
            id="cliente-foto"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant={getButtonVariant()}
            onClick={() => document.getElementById("cliente-foto")?.click()}
            disabled={isUploading}
            className="flex-1 h-12 border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 rounded-xl font-medium transition-all duration-200"
          >
            {getStatusIcon()}
            <span className="ml-2">{getStatusText()}</span>
          </Button>
          {(uploadStatus === "success" || currentUrl) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              disabled={isUploading}
              className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
        {fileName && (
          <div className="text-sm text-gray-600 px-3">
            <span className="font-medium">Arquivo:</span> {fileName}
          </div>
        )}
      </div>
    </div>
  )
}
