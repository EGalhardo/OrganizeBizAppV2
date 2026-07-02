"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Eye, EyeOff, Building, Mail, User, Lock } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface InviteData {
  email: string
  nome: string
  empresa_nome: string
  funcao_nome: string
  status: string
  expires_at: string
}

export default function ConvitePage() {
  const params = useParams()
  const router = useRouter()
  const [inviteData, setInviteData] = useState<InviteData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  const supabase = createClient()
  const token = params.token as string

  useEffect(() => {
    validateInvite()
  }, [token])

  const validateInvite = async () => {
    try {
      setIsLoading(true)

      // Validate token and get invite data
      const { data: inviteData, error } = await supabase
        .from("convites")
        .select("*")
        .eq("token", token)
        .eq("status", "pendente")
        .single()

      if (error || !inviteData) {
        setError("Convite inválido ou expirado")
        return
      }

      // Check if expired
      if (new Date(inviteData.expires_at) < new Date()) {
        setError("Este convite expirou")
        return
      }

      setInviteData(inviteData)
    } catch (error) {
      console.error("[v0] Error validating invite:", error)
      setError("Erro ao validar convite")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!password || !confirmPassword) {
      toast.error("Por favor, preencha todos os campos")
      return
    }

    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem")
      return
    }

    if (password.length < 8) {
      toast.error("A senha deve ter pelo menos 8 caracteres")
      return
    }

    setIsSubmitting(true)

    try {
      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: inviteData!.email,
        password: password,
        options: {
          data: {
            nome: inviteData!.nome,
            tipo_usuario: "trabalhador",
          },
        },
      })

      if (authError) {
        console.error("[v0] Auth error:", authError)
        toast.error("Erro ao criar conta: " + authError.message)
        return
      }

      if (!authData.user) {
        toast.error("Erro ao criar usuário")
        return
      }

      // Update invite status
      const { error: updateError } = await supabase
        .from("convites")
        .update({
          status: "aceito",
          accepted_at: new Date().toISOString(),
        })
        .eq("token", token)

      if (updateError) {
        console.error("[v0] Error updating invite:", updateError)
      }

      // Create trabalhador record
      const { error: trabalhadorError } = await supabase.from("trabalhadores").insert({
        user_id: authData.user.id,
        nome: inviteData!.nome,
        email: inviteData!.email,
        empresa_id: inviteData!.empresa_id,
        funcao_nome: inviteData!.funcao_nome,
        status: "ativo",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      if (trabalhadorError) {
        console.error("[v0] Error creating trabalhador:", trabalhadorError)
      }

      toast.success("Conta criada com sucesso! Redirecionando...")

      // Redirect to login
      setTimeout(() => {
        router.push("/login")
      }, 2000)
    } catch (error) {
      console.error("[v0] Unexpected error:", error)
      toast.error("Erro inesperado ao aceitar convite")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Validando convite...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Convite Inválido</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => router.push("/")} className="w-full">
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-t-lg">
          <div className="text-center">
            <Building className="w-12 h-12 mx-auto mb-3" />
            <CardTitle className="text-xl font-bold">Convite para OrganizeBiz</CardTitle>
            <p className="text-blue-100 text-sm mt-2">Você foi convidado para se juntar à {inviteData?.empresa_nome}</p>
          </div>
        </CardHeader>

        <CardContent className="p-8">
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Nome</p>
                <p className="font-medium">{inviteData?.nome}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{inviteData?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Building className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Função</p>
                <p className="font-medium">{inviteData?.funcao_nome}</p>
              </div>
            </div>
          </div>

          <Alert className="mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>Complete seu cadastro criando uma senha para acessar o sistema.</AlertDescription>
          </Alert>

          <form onSubmit={handleAcceptInvite} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Criar Senha *
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  required
                  minLength={8}
                  disabled={isSubmitting}
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Digite a senha novamente"
                required
                disabled={isSubmitting}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Criando Conta..." : "Aceitar Convite e Criar Conta"}
            </Button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-4">
            Este convite expira em {new Date(inviteData?.expires_at || "").toLocaleDateString("pt-AO")}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
