"use client"

import type React from "react"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@supabase/supabase-js"
import { Mail, Lock, Eye, EyeOff } from "lucide-react"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      toast({
        title: "Erro",
        description: "Seus dados estão incorretos!",
        variant: "destructive",
      })
      return
    }

    startTransition(async () => {
      try {
        // 1. Verificação de credenciais na tabela auth.users
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          // 3. Se a verificação falhar
          toast({
            title: "Erro",
            description: "Seus dados estão incorretos!",
            variant: "destructive",
          })
          return
        }

        if (data.user) {
          // 2. Se a verificação for bem-sucedida
          toast({
            title: "Sucesso!",
            description: "Login realizado com sucesso!",
          })

          // Redirecionar para a página Início
          router.push("/inicio")
        } else {
          toast({
            title: "Erro",
            description: "Seus dados estão incorretos!",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Erro no login:", error)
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
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">Faça login na sua conta</h2>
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
                  placeholder="Insira o Email"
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

          <div className="text-center text-sm text-gray-600">
            Não tem conta?{" "}
            <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
              Criar conta
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
