"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { Mail, Lock, Eye, EyeOff } from "lucide-react"

interface SignupFormProps {
  onSuccess?: () => void
  onError?: (error: string) => void
}

export function SignupForm({ onSuccess, onError }: SignupFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password || !confirmPassword) {
      const error = "Todos os campos são obrigatórios!"
      toast({
        title: "Erro",
        description: error,
        variant: "destructive",
      })
      onError?.(error)
      return
    }

    if (password !== confirmPassword) {
      const error = "As senhas não coincidem!"
      toast({
        title: "Erro",
        description: error,
        variant: "destructive",
      })
      onError?.(error)
      return
    }

    if (password.length < 6) {
      const error = "A senha deve ter pelo menos 6 caracteres!"
      toast({
        title: "Erro",
        description: error,
        variant: "destructive",
      })
      onError?.(error)
      return
    }

    setIsLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/inicio`,
        },
      })

      if (error) {
        let errorMessage = "Erro ao criar conta. Tente novamente."

        if (error.message.includes("User already registered")) {
          errorMessage = "Este email já está cadastrado. Faça login ou use outro email."
        } else if (error.message.includes("Invalid email")) {
          errorMessage = "Email inválido. Verifique o formato do email."
        } else if (error.message.includes("Password should be at least")) {
          errorMessage = "A senha deve ter pelo menos 6 caracteres."
        }

        toast({
          title: "Erro no Cadastro",
          description: errorMessage,
          variant: "destructive",
        })
        onError?.(errorMessage)
        return
      }

      if (data.user) {
        const successMessage = !data.session
          ? "Conta criada! Verifique seu email para confirmar."
          : "Conta criada com sucesso!"

        toast({
          title: "Sucesso!",
          description: successMessage,
        })

        // Reset form
        setEmail("")
        setPassword("")
        setConfirmPassword("")

        onSuccess?.()
      }
    } catch (error) {
      console.error("Signup error:", error)
      const errorMessage = "Erro inesperado. Tente novamente."
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      })
      onError?.(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="signup-email">Email</Label>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            id="signup-email"
            type="email"
            required
            disabled={isLoading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemplo@email.com"
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="signup-password">Senha</Label>
        <div className="relative mt-1">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            required
            disabled={isLoading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="pl-10 pr-10"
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

      <div>
        <Label htmlFor="signup-confirm-password">Confirmar Senha</Label>
        <div className="relative mt-1">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            id="signup-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            required
            disabled={isLoading}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha"
            className="pl-10 pr-10"
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700">
        {isLoading ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  )
}
