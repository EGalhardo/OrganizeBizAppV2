"use client"

import { useState, useTransition, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ProfileImageUploader } from "@/components/profile-image-uploader"
import { CompanyLogoUploader } from "@/components/company-logo-uploader"
import { signupAction } from "@/app/actions/signup-actions"
import { useToast } from "@/hooks/use-toast"
import { PublicRoute } from "@/components/auth-guard"
import { AffiliateCodeValidator } from "@/components/affiliate-code-validator"
import {
  User,
  Smartphone,
  CreditCard,
  Building,
  Calendar,
  MapPin,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
} from "lucide-react"

function SignUpPageContent() {
  const [profileImageUrl, setProfileImageUrl] = useState<string>("")
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>("")
  const [isPending, startTransition] = useTransition()
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [nif, setNif] = useState("")
  const [uploadProgress, setUploadProgress] = useState({ profile: 0, company: 0 })
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [affiliateCode, setAffiliateCode] = useState<string>("")
  const [affiliateValidation, setAffiliateValidation] = useState<{
    isValid: boolean
    data?: any
  }>({ isValid: false })

  useEffect(() => {
    const refCode = searchParams.get("ref") || searchParams.get("affiliate") || searchParams.get("codigo")

    if (refCode) {
      console.log("[v0] Affiliate code detected:", refCode)
      sessionStorage.setItem("affiliate_code", refCode)
      setAffiliateCode(refCode)
      validateAffiliateCode(refCode)
    } else {
      const storedCode = sessionStorage.getItem("affiliate_code")
      if (storedCode) {
        setAffiliateCode(storedCode)
        console.log("[v0] Using stored affiliate code:", storedCode)
      }
    }
  }, [searchParams])

  const validateAffiliateCode = async (code: string) => {
    try {
      console.log("[v0] Validating affiliate code:", code)
    } catch (error) {
      console.error("[v0] Error validating affiliate code:", error)
      sessionStorage.removeItem("affiliate_code")
      setAffiliateCode("")
    }
  }

  const validatePassword = (pwd: string) => {
    const minLength = pwd.length >= 8
    const hasUpper = /[A-Z]/.test(pwd)
    const hasLower = /[a-z]/.test(pwd)
    const hasNumber = /\d/.test(pwd)
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd)

    return {
      minLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSpecial,
      isStrong: minLength && hasUpper && hasLower && hasNumber && hasSpecial,
    }
  }

  const validateWhatsApp = (phone: string) => {
    const cleanPhone = phone.replace(/\s+/g, "")
    const portugalPattern = /^(\+351|351)?[0-9]{9}$/
    return portugalPattern.test(cleanPhone)
  }

  const validateNIF = (nifValue: string) => {
    if (!nifValue) return true
    const cleanNIF = nifValue.replace(/\s+/g, "")
    if (!/^\d{9}$/.test(cleanNIF)) return false

    const digits = cleanNIF.split("").map(Number)
    const checkSum = digits.slice(0, 8).reduce((sum, digit, index) => sum + digit * (9 - index), 0)
    const checkDigit = 11 - (checkSum % 11)
    const expectedCheckDigit = checkDigit >= 10 ? 0 : checkDigit

    return digits[8] === expectedCheckDigit
  }

  const formatWhatsApp = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.startsWith("351")) {
      return `+351 ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9, 12)}`
    }
    if (cleaned.length <= 9) {
      return `+351 ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)}`
    }
    return value
  }

  const handleAffiliateValidation = (isValid: boolean, affiliateData?: any) => {
    setAffiliateValidation({ isValid, data: affiliateData })
  }

  const handleProfileImageUpload = (url: string) => {
    setProfileImageUrl(url)
    setUploadProgress((prev) => ({ ...prev, profile: 100 }))
    console.log("Profile image uploaded:", url)
  }

  const handleProfileImageError = (error: string) => {
    console.error("Profile image upload error:", error)
    setUploadProgress((prev) => ({ ...prev, profile: 0 }))
    toast({
      title: "Erro no upload da foto de perfil",
      description: error,
      variant: "destructive",
    })
  }

  const handleCompanyLogoUpload = (url: string) => {
    setCompanyLogoUrl(url)
    setUploadProgress((prev) => ({ ...prev, company: 100 }))
    console.log("Company logo uploaded:", url)
  }

  const handleCompanyLogoError = (error: string) => {
    console.error("Company logo upload error:", error)
    setUploadProgress((prev) => ({ ...prev, company: 0 }))
    toast({
      title: "Erro no upload do logotipo",
      description: error,
      variant: "destructive",
    })
  }

  const handleSubmit = async (formData: FormData) => {
    if (!affiliateValidation.isValid) {
      toast({
        title: "Código de afiliado inválido",
        description: "Por favor, insira um código de afiliado válido.",
        variant: "destructive",
      })
      return
    }

    if (!passwordValidation.isStrong) {
      toast({
        title: "Senha inválida",
        description: "A senha deve ter pelo menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos.",
        variant: "destructive",
      })
      return
    }

    if (!isWhatsAppValid) {
      toast({
        title: "WhatsApp inválido",
        description: "Por favor, insira um número de WhatsApp português válido.",
        variant: "destructive",
      })
      return
    }

    if (!isNIFValid) {
      toast({
        title: "NIF inválido",
        description: "Por favor, insira um NIF português válido ou deixe em branco.",
        variant: "destructive",
      })
      return
    }

    formData.set("profile-image-url", profileImageUrl)
    formData.set("company-logo-url", companyLogoUrl)

    if (affiliateCode) {
      formData.set("affiliate-code", affiliateCode)
      console.log("[v0] Including affiliate code in signup:", affiliateCode)
    }

    startTransition(async () => {
      try {
        const result = await signupAction(formData)

        if (result.success) {
          sessionStorage.removeItem("affiliate_code")

          toast({
            title: "Sucesso!",
            description: result.message,
          })
          router.push("/inicio")
        } else {
          let errorMessage = result.error
          if (result.error.includes("already registered")) {
            errorMessage = "Este email já está registado. Tente fazer login ou use outro email."
          } else if (result.error.includes("weak password")) {
            errorMessage =
              "A senha é muito fraca. Use pelo menos 8 caracteres com maiúsculas, minúsculas, números e símbolos."
          } else if (result.error.includes("invalid email")) {
            errorMessage = "O formato do email é inválido."
          }

          toast({
            title: "Erro no registo",
            description: errorMessage,
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Erro inesperado",
          description: "Ocorreu um erro inesperado. Tente novamente.",
          variant: "destructive",
        })
      }
    })
  }

  const passwordValidation = validatePassword(password)
  const isWhatsAppValid = validateWhatsApp(whatsapp)
  const isNIFValid = validateNIF(nif)

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl space-y-6">
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Criar Conta</h2>
          {affiliateCode && (
            <div className="mt-2 text-center">
              <div className="text-sm text-green-600 mb-1">Código de afiliado detectado: {affiliateCode}</div>
              <AffiliateCodeValidator code={affiliateCode} onValidation={handleAffiliateValidation} />
            </div>
          )}
          {isPending && (
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: "60%" }}></div>
            </div>
          )}
        </div>
        <form action={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-800">Informações Pessoais</h3>
            <div className="mb-4">
              <div className="rounded-lg p-4 bg-white">
                <ProfileImageUploader
                  onUploadComplete={handleProfileImageUpload}
                  onUploadError={handleProfileImageError}
                />
                {uploadProgress.profile > 0 && uploadProgress.profile < 100 && (
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                    <div
                      className="bg-green-600 h-1 rounded-full transition-all"
                      style={{ width: `${uploadProgress.profile}%` }}
                    ></div>
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    className="pl-10 text-sm border-[#E5E7EB]"
                  />
                </div>
              </div>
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
                    className="pl-10 text-sm border-[#E5E7EB]"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="whatsapp-contact">Contacto WhatsApp</Label>
                <div className="relative mt-1">
                  <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  {whatsapp && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {isWhatsAppValid ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )}
                  <Input
                    id="whatsapp-contact"
                    name="whatsapp-contact"
                    type="tel"
                    required
                    disabled={isPending}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(formatWhatsApp(e.target.value))}
                    placeholder="Ex: +351 912 345 678"
                    className={`pl-10 pr-10 text-sm border-[#E5E7EB] ${!isWhatsAppValid && whatsapp ? "border-red-300" : ""}`}
                  />
                </div>
                {whatsapp && !isWhatsAppValid && (
                  <p className="mt-1 text-xs text-red-600">Formato inválido. Use: +351 912 345 678</p>
                )}
              </div>
              <div>
                <Label htmlFor="dob">Data de Nascimento</Label>
                <div className="relative mt-1">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="dob"
                    name="dob"
                    type="date"
                    required
                    disabled={isPending}
                    className="pl-10 text-sm border-[#E5E7EB]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="nif">NIF (Opcional)</Label>
                <div className="relative mt-1">
                  <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  {nif && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {isNIFValid ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )}
                  <Input
                    id="nif"
                    name="nif"
                    type="text"
                    disabled={isPending}
                    value={nif}
                    onChange={(e) => setNif(e.target.value)}
                    placeholder="Insira o NIF"
                    className={`pl-10 pr-10 text-sm border-[#E5E7EB] ${!isNIFValid && nif ? "border-red-300" : ""}`}
                  />
                </div>
                {nif && !isNIFValid && <p className="mt-1 text-xs text-red-600">NIF inválido. Deve ter 9 dígitos.</p>}
              </div>
            </div>
          </div>
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Informações da Empresa</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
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
                    className="pl-10 text-sm border-[#E5E7EB]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="rounded-lg p-4 bg-white">
                  <CompanyLogoUploader
                    onUploadComplete={handleCompanyLogoUpload}
                    onUploadError={handleCompanyLogoError}
                  />
                  {uploadProgress.company > 0 && uploadProgress.company < 100 && (
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                      <div
                        className="bg-green-600 h-1 rounded-full transition-all"
                        style={{ width: `${uploadProgress.company}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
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
                  className="pl-10 text-sm border-[#E5E7EB]"
                />
              </div>
            </div>
          </div>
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
                  className="pl-10 text-sm border-[#E5E7EB]"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  disabled={isPending}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Insira a Senha"
                  className="pl-10 pr-10 text-sm border-[#E5E7EB]"
                />
              </div>
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center space-x-2 text-xs">
                    <div
                      className={`flex h-1 w-full rounded ${passwordValidation.isStrong ? "bg-green-500" : passwordValidation.minLength && passwordValidation.hasUpper ? "bg-yellow-500" : "bg-red-500"}`}
                    ></div>
                    <span className={`text-xs ${passwordValidation.isStrong ? "text-green-600" : "text-gray-500"}`}>
                      {passwordValidation.isStrong ? "Forte" : "Fraca"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div
                      className={`flex items-center ${passwordValidation.minLength ? "text-green-600" : "text-gray-400"}`}
                    >
                      {passwordValidation.minLength ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <XCircle className="h-3 w-3 mr-1" />
                      )}
                      8+ caracteres
                    </div>
                    <div
                      className={`flex items-center ${passwordValidation.hasUpper ? "text-green-600" : "text-gray-400"}`}
                    >
                      {passwordValidation.hasUpper ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <XCircle className="h-3 w-3 mr-1" />
                      )}
                      Maiúscula
                    </div>
                    <div
                      className={`flex items-center ${passwordValidation.hasLower ? "text-green-600" : "text-gray-400"}`}
                    >
                      {passwordValidation.hasLower ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <XCircle className="h-3 w-3 mr-1" />
                      )}
                      Minúscula
                    </div>
                    <div
                      className={`flex items-center ${passwordValidation.hasNumber ? "text-green-600" : "text-gray-400"}`}
                    >
                      {passwordValidation.hasNumber ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <XCircle className="h-3 w-3 mr-1" />
                      )}
                      Número
                    </div>
                    <div
                      className={`flex items-center ${passwordValidation.hasSpecial ? "text-green-600" : "text-gray-400"} sm:col-span-2`}
                    >
                      {passwordValidation.hasSpecial ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <XCircle className="h-3 w-3 mr-1" />
                      )}
                      Símbolo especial
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div>
            <Button
              type="submit"
              disabled={
                isPending ||
                !affiliateValidation.isValid ||
                !passwordValidation.isStrong ||
                !isWhatsAppValid ||
                !isNIFValid
              }
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isPending ? "Criando conta..." : "Criar Conta"}
            </Button>
          </div>
        </form>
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

export default function SignUpPage() {
  return (
    <PublicRoute>
      <SignUpPageContent />
    </PublicRoute>
  )
}
