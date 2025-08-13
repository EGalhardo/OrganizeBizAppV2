"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/hooks/use-toast"

interface FornecedorUploaderProps {
  onUploadComplete: (url: string) => void
  currentUrl?: string
}

export function FornecedorUploader({ onUploadComplete, currentUrl }: FornecedorUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const [uploadedUrl, setUploadedUrl] = useState(currentUrl || "")
  const { toast } = useToast()

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Erro",
        description: "Apenas arquivos JPG, PNG e WebP são permitidos.",
        variant: "destructive",
      })
      return
    }

    // Validar tamanho (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erro",
        description: "O arquivo deve ter no máximo 5MB.",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    setUploadStatus("idle")

    try {
      // Gerar nome único
      const timestamp = Date.now()
      const randomId = Math.random().toString(36).substring(2, 15)
      const fileExtension = file.name.split(".").pop()
      const fileName = `fornecedor-${timestamp}-${randomId}.${fileExtension}`

      // Upload para Supabase Storage
      const { data, error } = await supabase.storage.from("profile-image-url").upload(fileName, file)

      if (error) {
        throw error
      }

      // Obter URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from("profile-image-url").getPublicUrl(fileName)

      setUploadedUrl(publicUrl)
      setUploadStatus("success")
      onUploadComplete(publicUrl)

      toast({
        title: "Sucesso",
        description: "Imagem enviada com sucesso!",
      })
    } catch (error) {
      console.error("Erro no upload:", error)
      setUploadStatus("error")
      toast({
        title: "Erro",
        description: "Falha ao enviar imagem. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    setUploadedUrl("")
    setUploadStatus("idle")
    onUploadComplete("")
  }

  const getStatusIcon = () => {
    if (isUploading) return <Loader2 className="w-5 h-5 animate-spin" />
    if (uploadStatus === "success") return <CheckCircle className="w-5 h-5 text-green-600" />
    if (uploadStatus === "error") return <AlertCircle className="w-5 h-5 text-red-600" />
    return <Upload className="w-5 h-5" />
  }

  const getStatusText = () => {
    if (isUploading) return "Enviando..."
    if (uploadStatus === "success") return "Imagem enviada"
    if (uploadStatus === "error") return "Erro no envio"
    return "Escolher Foto"
  }

  return (
    <div className="space-y-3">
      <Label htmlFor="fornecedor-foto" className="text-sm font-semibold text-gray-800">
        Foto do Fornecedor
      </Label>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Input
            id="fornecedor-foto"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => document.getElementById("fornecedor-foto")?.click()}
            disabled={isUploading}
            className="flex-1 h-12 border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 rounded-xl font-medium transition-all duration-200"
          >
            {getStatusIcon()}
            <span className="ml-2">{getStatusText()}</span>
          </Button>
          {uploadedUrl && (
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
        {uploadStatus === "success" && (
          <p className="text-sm text-green-600 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Imagem enviada com sucesso!
          </p>
        )}
        {uploadStatus === "error" && (
          <p className="text-sm text-red-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Erro ao enviar imagem. Tente novamente.
          </p>
        )}
      </div>
    </div>
  )
}
