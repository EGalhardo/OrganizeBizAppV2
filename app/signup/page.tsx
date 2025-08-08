"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { User, Smartphone, CreditCard, Building, ImageIcon, Calendar, MapPin, Mail, Lock } from 'lucide-react'
import { createClient } from "@/utils/supabase/client"
import { toast } from "@/components/ui/use-toast" // Assumindo que o toast está disponível

export default function SignUpPage() \{
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => \{
    event.preventDefault()
    setLoading(true)

    const formData = new FormData(event.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirm-password") as string
    const firstName = formData.get("first-name") as string
    const lastName = formData.get("last-name") as string
    const whatsappContact = formData.get("whatsapp-contact") as string
    const nif = formData.get("nif") as string
    const dob = formData.get("dob") as string
    const company = formData.get("company") as string
    const address = formData.get("address") as string
    const profilePictureFile = formData.get("profile-picture") as File
    const companyLogoFile = formData.get("company-logo") as File

    if (password !== confirmPassword) \{
      toast(\{
        title: "Erro de Senha",
        description: "As senhas não coincidem.",
        variant: "destructive",
      \})
      setLoading(false)
      return
    \}

    try \{
      // 1. Registrar o usuário com email e senha no Supabase Auth
      const \{ data: signUpData, error: signUpError \} = await supabase.auth.signUp(\{
        email,
        password,
        options: \{
          data: \{
            full_name: `$\{firstName\} $\{lastName\}`, // Armazenar nome completo nos metadados de autenticação
          \},
        \},
      \})

      if (signUpError) \{
        toast(\{
          title: "Erro ao Criar Conta",
          description: signUpError.message,
          variant: "destructive",
        \})
        setLoading(false)
        return
      \}

      if (!signUpData.user) \{
        toast(\{
          title: "Verificação Necessária",
          description: "Por favor, verifique seu email para completar o cadastro.",
          variant: "default",
        \})
        setLoading(false)
        // Opcionalmente, redirecionar para uma página de verificação
        router.push('/login?message=Check your email for verification link')
        return
      \}

      const userId = signUpData.user.id
      let avatarUrl: string | null = null
      let companyLogoUrl: string | null = null

      // 2. Fazer upload da foto de perfil
      if (profilePictureFile && profilePictureFile.size > 0) \{
        const fileExt = profilePictureFile.name.split('.').pop()
        const filePath = `$\{userId\}/profile_picture.$\{fileExt\}`
        const \{ data: avatarUploadData, error: avatarUploadError \} = await supabase.storage
          .from('avatars') // Certifique-se de que este bucket existe no Supabase Storage
          .upload(filePath, profilePictureFile, \{
            cacheControl: '3600',
            upsert: false,
          \})

        if (avatarUploadError) \{
          console.error("Erro ao fazer upload da foto de perfil:", avatarUploadError.message)
          toast(\{
            title: "Erro de Upload",
            description: "Não foi possível fazer upload da foto de perfil.",
            variant: "destructive",
          \})
        \} else \{
          const \{ data: publicUrlData \} = supabase.storage.from('avatars').getPublicUrl(filePath)
          avatarUrl = publicUrlData.publicUrl
        \}
      \}

      // 3. Fazer upload do logotipo da empresa
      if (companyLogoFile && companyLogoFile.size > 0) \{
        const fileExt = companyLogoFile.name.split('.').pop()
        const filePath = `$\{userId\}/company_logo.$\{fileExt\}`
        const \{ data: logoUploadData, error: logoUploadError \} = await supabase.storage
          .from('company-logos') // Certifique-se de que este bucket existe no Supabase Storage
          .upload(filePath, companyLogoFile, \{
            cacheControl: '3600',
            upsert: false,
          \})

        if (logoUploadError) \{
          console.error("Erro ao fazer upload do logotipo da empresa:", logoUploadError.message)
          toast(\{
            title: "Erro de Upload",
            description: "Não foi possível fazer upload do logotipo da empresa.",
            variant: "destructive",
          \})
        \} else \{
          const \{ data: publicUrlData \} = supabase.storage.from('company-logos').getPublicUrl(filePath)
          companyLogoUrl = publicUrlData.publicUrl
        \}
      \}

      // 4. Atualizar o perfil do usuário na tabela 'profiles'
      const \{ error: profileError \} = await supabase
        .from('profiles')
        .update(\{
          username: `$\{firstName\} $\{lastName\}`, // Usando username para o nome completo
          avatar_url: avatarUrl,
          user_metadata: \{
            whatsapp_contact: whatsappContact,
            nif: nif,
            date_of_birth: dob,
            company_name: company,
            company_logo_url: companyLogoUrl,
            address: address,
          \},
        \})
        .eq('id', userId)

      if (profileError) \{
        console.error("Erro ao atualizar perfil:", profileError.message)
        toast(\{
          title: "Erro ao Atualizar Perfil",
          description: profileError.message,
          variant: "destructive",
        \})
        setLoading(false)
        return
      \}

      toast(\{
        title: "Conta Criada com Sucesso!",
        description: "Sua conta foi criada. Você pode fazer login agora.",
        variant: "default",
      \})
      router.push("/login") // Redirecionar para a página de login após o cadastro bem-sucedido

    \} catch (error: any) \{
      console.error("Erro inesperado:", error.message)
      toast(\{
        title: "Erro Inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive",
      \})
    \} finally \{
      setLoading(false)
    \}
  \}

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl space-y-6">
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Criar Conta</h2>
        </div>
        <form className="mt-6 space-y-5" onSubmit=\{handleSignUp\}>
          \{/* Seção de Informações Pessoais */\}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-800">Informações Pessoais</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              \{/* Foto de Perfil */\}
              <div>
                <Label htmlFor="profile-picture">Foto de Perfil</Label>
                <div className="relative mt-1">
                  <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="profile-picture" name="profile-picture" type="file" className="pl-10 text-sm" accept="image/*" />
                </div>
              </div>
              \{/* Primeiro Nome */\}
              <div>
                <Label htmlFor="first-name">Primeiro Nome</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="first-name"
                    name="first-name"
                    type="text"
                    required
                    placeholder="Insira o Primeiro Nome"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              \{/* Último Nome */\}
              <div>
                <Label htmlFor="last-name">Último Nome</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="last-name"
                    name="last-name"
                    type="text"
                    required
                    placeholder="Insira o Último Nome"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              \{/* Contacto WhatsApp */\}
              <div>
                <Label htmlFor="whatsapp-contact">Contacto WhatsApp</Label>
                <div className="relative mt-1">
                  <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="whatsapp-contact"
                    name="whatsapp-contact"
                    type="tel"
                    required
                    placeholder="Ex: +351 912 345 678"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              \{/* NIF (opcional) */\}
              <div>
                <Label htmlFor="nif">NIF (Opcional)</Label>
                <div className="relative mt-1">
                  <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="nif" name="nif" type="text" placeholder="Insira o NIF" className="pl-10 text-sm" />
                </div>
              </div>
              \{/* Data de Nascimento */\}
              <div>
                <Label htmlFor="dob">Data de Nascimento</Label>
                <div className="relative mt-1">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="dob" name="dob" type="date" required className="pl-10 text-sm" />
                </div>
              </div>
            </div>
          </div>
          \{/* Seção de Informações da Empresa */\}
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Informações da Empresa</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              \{/* Empresa */\}
              <div>
                <Label htmlFor="company">Empresa</Label>
                <div className="relative mt-1">
                  <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="company"
                    name="company"
                    type="text"
                    required
                    placeholder="Nome da Empresa"
                    className="pl-10 text-sm"
                  />
                </div>
              </div>
              \{/* Logotipo da Empresa */\}
              <div>
                <Label htmlFor="company-logo">Logotipo da Empresa</Label>
                <div className="relative mt-1">
                  <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="company-logo" name="company-logo" type="file" className="pl-10 text-sm" accept="image/*" />
                </div>
              </div>
            </div>
          </div>
          \{/* Endereço (opcional) */\}
          <div className="space-y-3 pt-5">
            <h3 className="text-lg font-semibold text-gray-800">Endereço (Opcional)</h3>
            <div>
              <Label htmlFor="address">Endereço</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Textarea
                  id="address"
                  name="address"
                  placeholder="Insira o Endereço Completo"
                  rows=\{2\}
                  className="pl-10 text-sm"
                />
              </div>
            </div>
          </div>
          \{/* Email e Senha para Login */\}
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
                  placeholder="Insira a Senha"
                  className="pl-10 text-sm"
                />
              </div>
            </div>
            \{/* Password Confirmation */\}
            <div>
              <Label htmlFor="confirm-password">Confirmar Senha</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="confirm-password"
                  name="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  placeholder="Confirme a Senha"
                  className="pl-10 text-sm"
                />
              </div>
            </div>
          </div>
          \{/* Botão de Criar Conta */\}
          <div>
            <Button
              type="submit"
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              disabled=\{loading\}
            >
              \{loading ? "Criando Conta..." : "Criar Conta"\}
            </Button>
          </div>
        </form>
        \{/* Link para Login */\}
        <div className="text-center text-sm text-gray-600">
          Já tem conta?\{" "\}
          <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Login
          </Link>
        </div>
      </div>
    </div>
  )
\}
