"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase"

interface CaixaItemUploaderProps {
  onUploadComplete: (url: string) => void
  onUploadError: (error: string) => void
}

export function CaixaItemUploader({ onUploadComplete, onUploadError }: CaixaItemUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle")
  const [fileName, setFileName] = useState<string>("")
  const [uploadedUrl, setUploadedUrl] = useState<string>("")

  const supabase = createClient()

  const validateFile = (file: File): string | null => {
    // Validar tipo de arquivo
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      return "Apenas arquivos JPG, PNG e WebP são permitidos."
    }

    // Validar tamanho (5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB em bytes
    if (file.size > maxSize) {
      return "O arquivo deve ter no máximo 5MB."
    }

    return null
  }

  const generateUniqueFileName = (originalName: string): string => {
    const timestamp = Date.now()
    const randomId = Math.random().toString(36).substring(2, 15)
    const extension = originalName.split(".").pop()
    return `caixa-item-${timestamp}-${randomId}.${extension}`
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar arquivo
    const validationError = validateFile(file)
    if (validationError) {
      setUploadStatus("error")
      onUploadError(validationError)
      return
    }

    setIsUploading(true)
    setUploadStatus("uploading")
    setFileName(file.name)

    try {
      // Gerar nome único
      const uniqueFileName = generateUniqueFileName(file.name)

      // Fazer upload para o bucket 'produtos'
      const { data, error } = await supabase.storage.from("produtos").upload(uniqueFileName, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        throw error
      }

      // Obter URL pública
      const { data: publicUrlData } = supabase.storage.from("produtos").getPublicUrl(uniqueFileName)

      const publicUrl = publicUrlData.publicUrl

      setUploadedUrl(publicUrl)
      setUploadStatus("success")
      onUploadComplete(publicUrl)
    } catch (error) {
      console.error("Erro no upload:", error)
      setUploadStatus("error")
      onUploadError("Erro ao fazer upload da imagem. Tente novamente.")
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    setUploadStatus("idle")
    setFileName("")
    setUploadedUrl("")
    onUploadComplete("")

    // Limpar input
    const input = document.getElementById("caixa-item-foto") as HTMLInputElement
    if (input) {
      input.value = ""
    }
  }

  const getStatusIcon = () => {
    switch (uploadStatus) {
      case "uploading":
        return <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Upload className="w-5 h-5" />
    }
  }

  const getStatusText = () => {
    switch (uploadStatus) {
      case "uploading":
        return "Enviando..."
      case "success":
        return "Upload concluído!"
      case "error":
        return "Erro no upload"
      default:
        return "Escolher Foto"
    }
  }

  return (
    <div className="space-y-3">
      <Label htmlFor="caixa-item-foto" className="text-sm font-semibold text-gray-800">
        Foto do Item
      </Label>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Input
            id="caixa-item-foto"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => document.getElementById("caixa-item-foto")?.click()}
            disabled={isUploading}
            className="flex-1 h-12 border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 rounded-xl font-medium transition-all duration-200"
          >
            {getStatusIcon()}
            <span className="ml-2">{getStatusText()}</span>
          </Button>
          {(uploadStatus === "success" || uploadStatus === "error") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="h-12 w-12 rounded-xl hover:bg-red-50 hover:text-red-600"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>

        {fileName && (
          <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
            <span className="font-medium">Arquivo:</span> {fileName}
          </div>
        )}

        {uploadStatus === "success" && uploadedUrl && (
          <div className="text-sm text-green-600 bg-green-50 p-2 rounded-lg">✅ Imagem enviada com sucesso!</div>
        )}

        {uploadStatus === "error" && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">❌ Falha no upload. Tente novamente.</div>
        )}
      </div>

      {/* Campo oculto para armazenar a URL */}
      <input type="hidden" name="foto-url" value={uploadedUrl} />
    </div>
  )
}
