"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, Copy, Eye, EyeOff } from 'lucide-react'
import Link from "next/link"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { createClient } from "@/utils/supabase/client" // Import Supabase client
import { useToast } from "@/components/ui/use-toast" // Import useToast

export default function InformacoesPessoaisPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [companyLogo, setCompanyLogo] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isUploadingProfile, setIsUploadingProfile] = useState(false)
  const [isUploadingCompanyLogo, setIsUploadingCompanyLogo] = useState(false)

  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
    const getSessionAndProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUserId(session.user.id)
        // Fetch existing profile data including profile_image_url and company_logo_url
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('profile_image_url, company_logo_url') // Changed to profile_image_url
          .eq('id', session.user.id)
          .single()

        if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found (new user)
          console.error("Error fetching profile:", error)
          toast({
            title: "Erro ao carregar perfil",
            description: error.message,
            variant: "destructive",
          })
          setProfileImage(null) // Ensure state is null on error
          setCompanyLogo(null) // Ensure state is null on error
        } else if (profile) {
          if (profile.profile_image_url) { // Changed to profile_image_url
            const { data: publicUrl } = supabase.storage.from('profile-image').getPublicUrl(profile.profile_image_url) // Changed bucket name and column
            setProfileImage(publicUrl.publicUrl)
          } else {
            setProfileImage(null) // Explicitly set to null if no URL in DB
          }
          if (profile.company_logo_url) {
            const { data: publicUrl } = supabase.storage.from('company-logos').getPublicUrl(profile.company_logo_url)
            setCompanyLogo(publicUrl.publicUrl)
          } else {
            setCompanyLogo(null) // Explicitly set to null if no URL in DB
          }
        } else {
          // If no profile found (e.g., new user), ensure image states are null
          setProfileImage(null)
          setCompanyLogo(null)
        }
      } else {
        toast({
          title: "Sessão não encontrada",
          description: "Por favor, faça login novamente.",
          variant: "destructive",
        })
        setUserId(null) // Clear userId if no session
        setProfileImage(null) // Ensure state is null if no session
        setCompanyLogo(null) // Ensure state is null if no session
      }
    }
    getSessionAndProfile()
  }, [supabase, toast])

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!userId) {
      toast({
        title: "Erro de autenticação",
        description: "Usuário não logado. Por favor, faça login.",
        variant: "destructive",
      })
      return
    }

    setIsUploadingProfile(true)
    const filePath = `${userId}/profile.${file.name.split('.').pop()}` // Unique path for each user's profile image

    const { data, error } = await supabase.storage
      .from('profile-image') // Changed bucket name
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true, // Overwrite if file exists
      })

    if (error) {
      toast({
        title: "Erro ao carregar foto de perfil",
        description: error.message,
        variant: "destructive",
      })
    } else {
      const { data: publicUrlData } = supabase.storage.from('profile-image').getPublicUrl(data.path) // Changed bucket name
      setProfileImage(publicUrlData.publicUrl)

      // Update profile in database
      const { error: dbError } = await supabase
        .from('profiles')
        .upsert({ id: userId, profile_image_url: data.path }) // Changed to profile_image_url
        .eq('id', userId)

      if (dbError) {
        toast({
          title: "Erro ao atualizar perfil",
          description: dbError.message,
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso!",
          description: "Foto de perfil carregada e atualizada.",
          variant: "success",
        })
      }
    }
    setIsUploadingProfile(false)
  }

  const handleCompanyLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!userId) {
      toast({
        title: "Erro de autenticação",
        description: "Usuário não logado. Por favor, faça login.",
        variant: "destructive",
      })
      return
    }

    setIsUploadingCompanyLogo(true)
    const filePath = `${userId}/company-logo.${file.name.split('.').pop()}` // Unique path for each user's company logo

    const { data, error } = await supabase.storage
      .from('company-logos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true, // Overwrite if file exists
      })

    if (error) {
      toast({
        title: "Erro ao carregar logotipo da empresa",
        description: error.message,
        variant: "destructive",
      })
    } else {
      const { data: publicUrlData } = supabase.storage.from('company-logos').getPublicUrl(data.path)
      setCompanyLogo(publicUrlData.publicUrl)

      // Update profile in database
      const { error: dbError } = await supabase
        .from('profiles')
        .upsert({ id: userId, company_logo_url: data.path })
        .eq('id', userId)

      if (dbError) {
        toast({
          title: "Erro ao atualizar perfil",
          description: dbError.message,
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sucesso!",
          description: "Logotipo da empresa carregado e atualizado.",
          variant: "success",
        })
      }
    }
    setIsUploadingCompanyLogo(false)
  }

  const copyAffiliateLink = () => {
    navigator.clipboard.writeText("https://organizebiz.com/ref/user123")
    toast({
      title: "Link copiado!",
      description: "O link de afiliado foi copiado para a área de transferência.",
    })
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Informações Pessoais" />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Informações Pessoais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Picture */}
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                      {profileImage ? (
                        <img
                          src={profileImage || "/placeholder.svg"}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl sm:text-3xl">👤</span>
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={isUploadingProfile}
                      />
                    </label>
                  </div>
                  <Label className="text-sm font-medium">Foto de Perfil {isUploadingProfile && "(Carregando...)"}</Label>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Primeiro Nome</Label>
                    <Input id="firstName" placeholder="Digite seu primeiro nome" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Último Nome</Label>
                    <Input id="lastName" placeholder="Digite seu último nome" />
                  </div>
                </div>

                {/* Contact and NIF */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">Contacto WhatsApp</Label>
                    <Input id="whatsapp" placeholder="+244 900 000 000" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nif">NIF (Opcional)</Label>
                    <Input id="nif" placeholder="Digite seu NIF" />
                  </div>
                </div>

                {/* Company and Date of Birth */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company">Empresa</Label>
                    <Input id="company" placeholder="Nome da empresa" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyLogo">Logotipo Empresa</Label>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
                        {companyLogo ? (
                          <img
                            src={companyLogo || "/placeholder.svg"}
                            alt="Company Logo"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">Logo</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <label className="cursor-pointer">
                          <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                            <Upload className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600">Carregar logotipo</span>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCompanyLogoUpload}
                            className="hidden"
                            id="companyLogo"
                            disabled={isUploadingCompanyLogo}
                          />
                        </label>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">{isUploadingCompanyLogo && "(Carregando...)"}</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Data de Nascimento</Label>
                    <Input id="dateOfBirth" type="date" />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">Endereço (Opcional)</Label>
                  <Textarea id="address" placeholder="Digite seu endereço completo" rows={3} />
                </div>

                {/* Signature and Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signature">Assinatura</Label>
                    <Input id="signature" placeholder="Sua assinatura digital" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                        <SelectItem value="pendente">Pendente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Segurança</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Senha Atual</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      placeholder="Digite sua senha atual"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova Senha</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Digite sua nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirme sua nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Affiliates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Afiliados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="affiliateLink">Link de Afiliado</Label>
                  <div className="flex gap-2">
                    <Input id="affiliateLink" value="https://organizebiz.com/ref/user123" readOnly className="flex-1" />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={copyAffiliateLink}
                      className="shrink-0 bg-transparent"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Compartilhe este link para ganhar comissões por cada novo usuário que se cadastrar.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button className="flex-1 sm:flex-none sm:w-32 h-11 bg-blue-600 hover:bg-blue-700" asChild>
                <Link href="/">Cancelar</Link>
              </Button>
              <Button className="flex-1 sm:flex-none sm:w-32 h-11 bg-white border border-[#2563eb] text-[#2563eb] hover:bg-gray-50">
                Salvar
              </Button>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
