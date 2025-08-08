'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import Link from 'next/link' // Importar Link do next/link

export default function SignupPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const confirmPassword = formData.get('confirm-password') as string
    const firstName = formData.get('first-name') as string
    const lastName = formData.get('last-name') as string
    const contact = formData.get('contact') as string
    const nif = formData.get('nif') as string
    const dob = formData.get('dob') as string
    const companyName = formData.get('company-name') as string
    const companyAddress = formData.get('company-address') as string
    const profilePictureFile = formData.get('profile-picture') as File
    const companyLogoFile = formData.get('company-logo') as File

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.')
      setLoading(false)
      return
    }

    try {
      // 1. Sign up user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            contact,
            nif,
            dob,
            company_name: companyName,
            company_address: companyAddress,
          },
        },
      })

      if (signUpError) {
        toast.error(`Erro ao cadastrar: ${signUpError.message}`)
        setLoading(false)
        return
      }

      const userId = signUpData.user?.id

      if (!userId) {
        toast.error('Erro: ID do usuário não encontrado após o cadastro.')
        setLoading(false)
        return
      }

      let profilePictureUrl: string | null = null
      let companyLogoUrl: string | null = null

      // 2. Upload profile picture
      if (profilePictureFile && profilePictureFile.size > 0) {
        const fileExt = profilePictureFile.name.split('.').pop()
        const filePath = `${userId}/profile_picture.${fileExt}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('avatars') // Assuming 'avatars' bucket exists
          .upload(filePath, profilePictureFile, {
            cacheControl: '3600',
            upsert: true,
          })

        if (uploadError) {
          console.error('Erro ao fazer upload da foto de perfil:', uploadError)
          toast.error(`Erro ao fazer upload da foto de perfil: ${uploadError.message}`)
        } else {
          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(filePath)
          profilePictureUrl = publicUrlData.publicUrl
        }
      }

      // 3. Upload company logo
      if (companyLogoFile && companyLogoFile.size > 0) {
        const fileExt = companyLogoFile.name.split('.').pop()
        const filePath = `${userId}/company_logo.${fileExt}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('company-logos') // Assuming 'company-logos' bucket exists
          .upload(filePath, companyLogoFile, {
            cacheControl: '3600',
            upsert: true,
          })

        if (uploadError) {
          console.error('Erro ao fazer upload do logotipo da empresa:', uploadError)
          toast.error(`Erro ao fazer upload do logotipo da empresa: ${uploadError.message}`)
        } else {
          const { data: publicUrlData } = supabase.storage
            .from('company-logos')
            .getPublicUrl(filePath)
          companyLogoUrl = publicUrlData.publicUrl
        }
      }

      // 4. Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          username: `${firstName} ${lastName}`, // Combine first and last name for username
          avatar_url: profilePictureUrl,
          user_metadata: {
            contact,
            nif,
            dob,
            company_name: companyName,
            company_address: companyAddress,
            company_logo_url: companyLogoUrl,
          },
          updated_at: new Date().toISOString(),
        })

      if (profileError) {
        toast.error(`Erro ao atualizar perfil: ${profileError.message}`)
        setLoading(false)
        return
      }

      toast.success('Cadastro realizado com sucesso! Por favor, verifique seu e-mail para confirmar a conta.')
      router.push('/login')

    } catch (error: any) {
      console.error('Erro inesperado durante o cadastro:', error)
      toast.error(`Ocorreu um erro inesperado: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4"> {/* Fundo branco */}
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Criar uma Conta</CardTitle>
          <CardDescription>Preencha os campos abaixo para criar sua conta.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-name">Primeiro Nome</Label>
                <Input id="first-name" name="first-name" placeholder="Seu primeiro nome" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Último Nome</Label>
                <Input id="last-name" name="last-name" placeholder="Seu último nome" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar Senha</Label>
              <Input id="confirm-password" name="confirm-password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contacto</Label>
              <Input id="contact" name="contact" type="tel" placeholder="+244 9XX XXX XXX" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nif">NIF</Label>
              <Input id="nif" name="nif" placeholder="Seu NIF" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Data de Nascimento</Label>
              <Input id="dob" name="dob" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-name">Nome da Empresa</Label>
              <Input id="company-name" name="company-name" placeholder="Nome da sua empresa" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-address">Endereço da Empresa</Label>
              <Input id="company-address" name="company-address" placeholder="Endereço da sua empresa" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-picture">Foto de Perfil</Label>
              <Input id="profile-picture" name="profile-picture" type="file" accept="image/*" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-logo">Logotipo da Empresa</Label>
              <Input id="company-logo" name="company-logo" type="file" accept="image/*" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cadastrando...
                </>
              ) : (
                'Cadastrar'
              )}
            </Button>
          </form>
          {/* Texto "Login" abaixo do botão "Cadastrar" */}
          <div className="mt-4 text-center text-sm text-gray-600">
            Já tem conta?{' '}
            <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
