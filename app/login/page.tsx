"use client"

import type React from "react"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { Mail, Lock, Eye, EyeOff } from "lucide-react"
import { PublicRoute } from "@/components/auth-guard"

function LoginPageContent() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      toast({
        title: "Erro",
        description: "Email e senha são obrigatórios!",
        variant: "destructive",
      })
      return
    }

    startTransition(async () => {
      try {
        console.log("[v0] Tentando fazer login com:", email)
        console.log("[v0] Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)
        console.log("[v0] Environment:", typeof window !== "undefined" ? "client" : "server")

        const loginWithTimeout = async () => {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

          try {
            const { data, error } = await supabase.auth.signInWithPassword({
              email,
              password,
            })
            clearTimeout(timeoutId)
            return { data, error }
          } catch (error) {
            clearTimeout(timeoutId)
            if (error.name === "AbortError") {
              throw new Error("Request timeout - please check your connection")
            }
            throw error
          }
        }

        const { data, error } = await loginWithTimeout()

        console.log("[v0] Resultado do login:", { data: !!data.user, error: error?.message })

        if (error) {
          console.error("[v0] Erro no login:", error.message)

          let errorMessage = "Erro ao fazer login. Tente novamente."

          if (error.message === "Failed to fetch" || error.message.includes("fetch")) {
            errorMessage = "Erro de conexão. Verifique sua internet e tente novamente."
          } else if (error.message === "Invalid login credentials") {
            errorMessage = "Email ou senha incorretos. Verifique suas credenciais ou crie uma conta."
          } else if (error.message.includes("Email not confirmed")) {
            errorMessage = "Email não confirmado. Verifique sua caixa de entrada."
          } else if (error.message.includes("Too many requests")) {
            errorMessage = "Muitas tentativas. Aguarde alguns minutos e tente novamente."
          } else if (error.message.includes("timeout")) {
            errorMessage = "Tempo limite excedido. Verifique sua conexão e tente novamente."
          }

          toast({
            title: "Erro no Login",
            description: errorMessage,
            variant: "destructive",
          })
          return
        }

        if (data.user) {
          console.log("[v0] Login bem-sucedido, usuário:", data.user.email)
          toast({
            title: "Sucesso!",
            description: "Login realizado com sucesso!",
          })

          setTimeout(() => {
            console.log("[v0] Redirecionando para /inicio")
            router.push("/inicio")
          }, 100)
        } else {
          console.log("[v0] Login falhou - sem usuário retornado")
          toast({
            title: "Erro",
            description: "Falha na autenticação. Tente novamente.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("[v0] Erro inesperado no login:", error)

        let errorMessage = "Erro inesperado. Verifique sua conexão e tente novamente."
        if (error.message?.includes("timeout")) {
          errorMessage = "Tempo limite excedido. Verifique sua conexão e tente novamente."
        } else if (error.message?.includes("fetch")) {
          errorMessage = "Erro de rede. Verifique sua conexão com a internet."
        }

        toast({
          title: "Erro",
          description: errorMessage,
          variant: "destructive",
        })
      }
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">Faça login na sua conta</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Não tem conta ainda?{" "}
            <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
              Crie uma conta gratuita
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="pl-10 border-[#E5E7EB]"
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
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isPending}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Insira a Senha"
                  className="pl-10 pr-10 border-[#E5E7EB]"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <Link href="/reset-password" className="font-medium text-blue-600 hover:text-blue-500">
                Esqueceu a senha?
              </Link>
            </div>
            <div className="text-sm">
              <Link href="/redefinir-senha" className="font-medium text-blue-600 hover:text-blue-500">
                Redefinir Senha
              </Link>
            </div>
          </div>

          <div>
            <Button
              type="submit"
              disabled={isPending}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isPending ? "Entrando..." : "Login"}
            </Button>
          </div>

          <div className="text-center">
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-md">
              <p className="font-medium mb-1">Para testar o app:</p>
              <p>1. Crie uma conta usando o botão "Criar conta gratuita"</p>
              <p>2. Ou use credenciais válidas se já tem uma conta</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <PublicRoute>
      <LoginPageContent />
    </PublicRoute>
  )
}
