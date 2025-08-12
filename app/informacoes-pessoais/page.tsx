"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, Copy, Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { useAuth, useBusiness } from "@/lib/contexts/app-context"
import { usePageData } from "@/lib/hooks/use-page-data"
import { toast } from "@/hooks/use-toast"

export default function InformacoesPessoaisPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [companyLogo, setCompanyLogo] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    whatsapp: "",
    nif: "",
    company: "",
    dateOfBirth: "",
    address: "",
    signature: "",
    status: "ativo",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const { user, userProfile, refreshUserData } = useAuth()
  const { businessData, updateBusinessData } = useBusiness()

  const {
    data: profileData,
    updateItem: updateProfile,
    loading,
  } = usePageData({
    table: "profiles",
    select: "*",
  })

  useEffect(() => {
    window.scrollTo(0, 0)

    if (userProfile) {
      setFormData({
        firstName: userProfile.full_name?.split(" ")[0] || "",
        lastName: userProfile.full_name?.split(" ").slice(1).join(" ") || "",
        whatsapp: profileData?.[0]?.whatsapp || "",
        nif: profileData?.[0]?.nif || "",
        company: profileData?.[0]?.company || "",
        dateOfBirth: profileData?.[0]?.date_of_birth || "",
        address: profileData?.[0]?.address || "",
        signature: profileData?.[0]?.signature || "",
        status: profileData?.[0]?.status || "ativo",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      setProfileImage(userProfile.avatar_url || null)
      setCompanyLogo(profileData?.[0]?.company_logo || null)
    }
  }, [userProfile, profileData])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileImage(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCompanyLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setCompanyLogo(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const copyAffiliateLink = () => {
    const affiliateLink = `https://organizebiz.com/ref/${user?.id || "user123"}`
    navigator.clipboard.writeText(affiliateLink)
    toast({
      title: "Link copiado!",
      description: "Link de afiliado copiado para a área de transferência.",
    })
  }

  const handleSave = async () => {
    if (!user) return

    try {
      // Validação de senhas
      if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
        toast({
          title: "Erro",
          description: "As senhas não coincidem.",
          variant: "destructive",
        })
        return
      }

      // Atualizar perfil no Supabase
      const profileUpdate = {
        full_name: `${formData.firstName} ${formData.lastName}`.trim(),
        whatsapp: formData.whatsapp,
        nif: formData.nif,
        company: formData.company,
        date_of_birth: formData.dateOfBirth,
        address: formData.address,
        signature: formData.signature,
        status: formData.status,
        avatar_url: profileImage,
        company_logo: companyLogo,
        updated_at: new Date().toISOString(),
      }

      await updateProfile(user.id, profileUpdate)

      // Atualizar dados de negócio se empresa mudou
      if (formData.company !== profileData?.[0]?.company) {
        updateBusinessData({
          companyName: formData.company,
        })
      }

      // Refresh dos dados do usuário
      await refreshUserData()

      toast({
        title: "Sucesso!",
        description: "Informações pessoais atualizadas com sucesso.",
      })
    } catch (error) {
      console.error("Erro ao salvar:", error)
      toast({
        title: "Erro",
        description: "Erro ao salvar as informações. Tente novamente.",
        variant: "destructive",
      })
    }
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
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  <Label className="text-sm font-medium">Foto de Perfil</Label>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Primeiro Nome</Label>
                    <Input
                      id="firstName"
                      placeholder="Digite seu primeiro nome"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Último Nome</Label>
                    <Input
                      id="lastName"
                      placeholder="Digite seu último nome"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                    />
                  </div>
                </div>

                {/* Contact and NIF */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">Contacto WhatsApp</Label>
                    <Input
                      id="whatsapp"
                      placeholder="+244 900 000 000"
                      value={formData.whatsapp}
                      onChange={(e) => handleInputChange("whatsapp", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nif">NIF (Opcional)</Label>
                    <Input
                      id="nif"
                      placeholder="Digite seu NIF"
                      value={formData.nif}
                      onChange={(e) => handleInputChange("nif", e.target.value)}
                    />
                  </div>
                </div>

                {/* Company and Date of Birth */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company">Empresa</Label>
                    <Input
                      id="company"
                      placeholder="Nome da empresa"
                      value={formData.company}
                      onChange={(e) => handleInputChange("company", e.target.value)}
                    />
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
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Data de Nascimento</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">Endereço (Opcional)</Label>
                  <Textarea
                    id="address"
                    placeholder="Digite seu endereço completo"
                    rows={3}
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                  />
                </div>

                {/* Signature and Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signature">Assinatura</Label>
                    <Input
                      id="signature"
                      placeholder="Sua assinatura digital"
                      value={formData.signature}
                      onChange={(e) => handleInputChange("signature", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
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
                      value={formData.currentPassword}
                      onChange={(e) => handleInputChange("currentPassword", e.target.value)}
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
                      value={formData.newPassword}
                      onChange={(e) => handleInputChange("newPassword", e.target.value)}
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
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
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
                    <Input
                      id="affiliateLink"
                      value={`https://organizebiz.com/ref/${user?.id || "user123"}`}
                      readOnly
                      className="flex-1"
                    />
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
              <Button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 sm:flex-none sm:w-32 h-11 bg-white border border-[#2563eb] text-[#2563eb] hover:bg-gray-50"
              >
                {loading ? "Salvando..." : "Salvar"}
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
