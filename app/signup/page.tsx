'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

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
            contact: contact,
            nif: nif,
            dob: dob,
            company_name: companyName,
            company_address: companyAddress,
          },
        },
      })

      if (signUpError) {
        throw signUpError
      }

      const userId = signUpData.user?.id

      if (!userId) {
        throw new Error('Usuário não criado. ID do usuário ausente.')
      }

      let profilePictureUrl: string | null = null
      if (profilePictureFile && profilePictureFile.size > 0) {
        const { data: profilePicData, error: profilePicError } = await supabase.storage
          .from('avatars')
          .upload(`${userId}/${profilePictureFile.name}`, profilePictureFile, {
            cacheControl: '3600',
            upsert: false,
          })

        if (profilePicError) {
          throw profilePicError
        }
        profilePictureUrl = supabase.storage.from('avatars').getPublicUrl(profilePicData.path).data.publicUrl
      }

      let companyLogoUrl: string | null = null
      if (companyLogoFile && companyLogoFile.size > 0) {
        const { data: companyLogoData, error: companyLogoError } = await supabase.storage
          .from('company-logos')
          .upload(`${userId}/${companyLogoFile.name}`, companyLogoFile, {
            cacheControl: '3600',
            upsert: false,
          })

        if (companyLogoError) {
          throw companyLogoError
        }
        companyLogoUrl = supabase.storage.from('company-logos').getPublicUrl(companyLogoData.path).data.publicUrl
      }

      // 3. Update profiles table with additional data and image URLs
      const { error: updateProfileError } = await supabase
        .from('profiles')
        .upsert(
          {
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
          },
          { onConflict: 'id' } // Use onConflict to handle existing user profiles
        )

      if (updateProfileError) {
        throw updateProfileError
      }

      toast.success('Conta criada com sucesso! Por favor, verifique seu e-mail para confirmar.')
      router.push('/login')
    } catch (error: any) {
      toast.error(`Erro ao cadastrar: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <Card className="w-full max-w-md shadow-lg border-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Criar uma Conta</CardTitle>
          <CardDescription>Preencha os campos abaixo para criar sua conta.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first-name">Primeiro Nome</Label>
                <Input id="first-name" name="first-name" placeholder="Seu primeiro nome" required />
              </div>
              <div>
                <Label htmlFor="last-name">Último Nome</Label>
                <Input id="last-name" name="last-name" placeholder="Seu último nome" required />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="seu@email.com" required />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <div>
              <Label htmlFor="confirm-password">Confirmar Senha</Label>
              <Input id="confirm-password" name="confirm-password" type="password" required />
            </div>
            <div>
              <Label htmlFor="contact">Contacto</Label>
              <Input id="contact" name="contact" type="tel" placeholder="9XX XXX XXX" />
            </div>
            <div>
              <Label htmlFor="nif">NIF</Label>
              <Input id="nif" name="nif" placeholder="Seu NIF" />
            </div>
            <div>
              <Label htmlFor="dob">Data de Nascimento</Label>
              <Input id="dob" name="dob" type="date" />
            </div>
            <div>
              <Label htmlFor="company-name">Nome da Empresa (Opcional)</Label>
              <Input id="company-name" name="company-name" placeholder="Nome da sua empresa" />
            </div>
            <div>
              <Label htmlFor="company-address">Endereço da Empresa (Opcional)</Label>
              <Input id="company-address" name="company-address" placeholder="Endereço da sua empresa" />
            </div>
            <div>
              <Label htmlFor="profile-picture">Foto de Perfil (Opcional)</Label>
              <Input id="profile-picture" name="profile-picture" type="file" accept="image/*" />
            </div>
            <div>
              <Label htmlFor="company-logo">Logotipo da Empresa (Opcional)</Label>
              <Input id="company-logo" name="company-logo" type="file" accept="image/*" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-gray-600">
            Já tem conta?{' '}
            <Link href="/login" className="font-medium text-blue-600 hover:underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
