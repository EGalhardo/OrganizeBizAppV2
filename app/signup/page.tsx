"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ProfileImageUploader } from "@/components/profile-image-uploader"
import { CompanyLogoUploader } from "@/components/company-logo-uploader"
import { signupAction } from "@/app/actions/signup-actions"
import { useToast } from "@/hooks/use-toast"
import { User, Smartphone, CreditCard, Building, Calendar, MapPin, Mail, Lock } from "lucide-react"

export default function SignUpPage() {
  const [profileImageUrl, setProfileImageUrl] = useState<string>("")
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>("")
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()
  const router = useRouter()

  const handleProfileImageUpload = (url: string) => {
    setProfileImageUrl(url)
    console.log("Profile image uploaded:", url)
  }

  const handleProfileImageError = (error: string) => {
    console.error("Profile image upload error:", error)
    toast({
      title: "Erro no upload",
      description: error,
      variant: "destructive",
    })
  }

  const handleCompanyLogoUpload = (url: string) => {
    setCompanyLogoUrl(url)
    console.log("Company logo uploaded:", url)
  }

  const handleCompanyLogoError = (error: string) => {
    console.error("Company logo upload error:", error)
    toast({
      title: "Erro no upload",
      description: error,
      variant: "destructive",
    })
  }

  const handleSubmit = async (formData: FormData) => {
    // Adicionar URLs das imagens ao FormData
    formData.set("profile-image-url", profileImageUrl)
    formData.set("company-logo-url", companyLogoUrl)

    startTransition(async () => {
      try {
        const result = await signupAction(formData)

        if (result.success) {
          toast({
            title: "Sucesso!",
            description: result.message,
          })
          // Redirecionar para /inicio
          router.push("/inicio")
        } else {
          toast({
            title: "Erro",
            description: result.error,
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Erro",
          description: "Seus dados estão incorretos!",
          variant: "destructive",
        })
      }
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl space-y-6">
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Criar Conta</h2>
        </div>
        <form action={handleSubmit} className="mt-6 space-y-5">
          {/* Seção de Informações Pessoais */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-800">Informações Pessoais</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Foto de Perfil */}
              <ProfileImageUploader
                onUploadComplete={handleProfileImageUpload}
                onUploadError={handleProfileImageError}
              />
              {/* Primeiro Nome */}
              <div>
                <Label htmlFor="first-name">Primeiro Nome</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="first-name"
                    name="first-name"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="Insira o Primeiro Nome"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              {/* Último Nome */}
              <div>
                <Label htmlFor="last-name">Último Nome</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="last-name"
                    name="last-name"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="Insira o Último Nome"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              {/* Contacto WhatsApp */}
              <div>
                <Label htmlFor="whatsapp-contact">Contacto WhatsApp</Label>
                <div className="relative mt-1">
                  <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="whatsapp-contact"
                    name="whatsapp-contact"
                    type="tel"
                    required
                    disabled={isPending}
                    placeholder="Ex: +351 912 345 678"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              {/* NIF (opcional) */}
              <div>
                <Label htmlFor="nif">NIF (Opcional)</Label>
                <div className="relative mt-1">
                  <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="nif"
                    name="nif"
                    type="text"
                    disabled={isPending}
                    placeholder="Insira o NIF"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              {/* Data de Nascimento */}
              <div>
                <Label htmlFor="dob">Data de Nascimento</Label>
                <div className="relative mt-1">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="dob" name="dob" type="date" required disabled={isPending} className="pl-10 text-sm" />
                </div>
              </div>
            </div>
          </div>
          {/* Seção de Informações da Empresa */}
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Informações da Empresa</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Empresa */}
              <div>
                <Label htmlFor="company">Empresa</Label>
                <div className="relative mt-1">
                  <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="company"
                    name="company"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="Nome da Empresa"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              {/* Logotipo da Empresa */}
              <CompanyLogoUploader onUploadComplete={handleCompanyLogoUpload} onUploadError={handleCompanyLogoError} />
            </div>
          </div>
          {/* Endereço (opcional) */}
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Endereço (Opcional)</h3>
            <div>
              <Label htmlFor="address">Endereço</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Textarea
                  id="address"
                  name="address"
                  disabled={isPending}
                  placeholder="Insira o Endereço Completo"
                  rows={2}
                  className="pl-10 text-sm"
                />
              </div>
            </div>
          </div>
          {/* Email e Senha para Login */}
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Credenciais de Acesso</h3>
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isPending}
                  placeholder="Insira o Email"
                  className="pl-10 text-sm"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={isPending}
                  placeholder="Insira a Senha"
                  className="pl-10 text-sm"
                />
              </div>
            </div>
          </div>
          {/* Botão de Criar Conta */}
          <div>
            <Button
              type="submit"
              disabled={isPending}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isPending ? "Criando conta..." : "Criar Conta"}
            </Button>
          </div>
        </form>
        {/* Link para Login */}
        <div className="text-center text-sm text-gray-600">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Login
          </Link>
        </div>
      </div>
    </div>
  )
}
