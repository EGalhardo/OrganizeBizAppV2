"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { User, Smartphone, CreditCard, Building, ImageIcon, Calendar, MapPin, Mail, Lock } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import {
  Alert,
  AlertDescription
} from "@/components/ui/alert"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { v4 as uuidv4 } from 'uuid'; // Importar uuid para nomes de arquivo únicos

export default function SignUpPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null)
  const [companyLogoFile, setCompanyLogoFile] = useState<File | null>(null)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    const form = e.currentTarget as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;
    
    const firstName = (form.elements.namedItem('first-name') as HTMLInputElement).value;
    const lastName = (form.elements.namedItem('last-name') as HTMLInputElement).value;
    const whatsappContact = (form.elements.namedItem('whatsapp-contact') as HTMLInputElement).value;
    const nif = (form.elements.namedItem('nif') as HTMLInputElement).value;
    const dob = (form.elements.namedItem('dob') as HTMLInputElement).value; // Date of Birth
    const companyName = (form.elements.namedItem('company') as HTMLInputElement).value;
    const address = (form.elements.namedItem('address') as HTMLTextAreaElement).value;

    const supabase = createClient()

    // 1. Registro de Credenciais de Acesso
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    // Se o usuário foi criado (mesmo que precise de verificação de e-mail)
    if (authData.user) {
      const userId = authData.user.id;
      let profileImageUrl: string | null = null; // Changed to profileImageUrl
      let companyLogoUrl: string | null = null;

      // 2. Upload da Foto de Perfil (se selecionada)
      if (profilePictureFile) {
        const fileExt = profilePictureFile.name.split('.').pop();
        const filePath = `${userId}/${uuidv4()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('profile-image') // Nome do bucket para fotos de perfil
          .upload(filePath, profilePictureFile, {
            cacheControl: '3600',
            upsert: false, // Não sobrescrever se já existir
          });

        if (uploadError) {
          console.error("Error uploading profile picture:", uploadError);
          setError(`Erro ao carregar foto de perfil: ${uploadError.message}`);
          setLoading(false);
          return;
        }
        // Obter a URL pública da imagem carregada
        const { data: publicUrlData } = supabase.storage
          .from('profile-image')
          .getPublicUrl(filePath);
        profileImageUrl = publicUrlData.publicUrl; // Changed to profileImageUrl
      }

      // 3. Upload do Logotipo da Empresa (se selecionado)
      if (companyLogoFile) {
        const fileExt = companyLogoFile.name.split('.').pop();
        const filePath = `${userId}/${uuidv4()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('company-logos') // Nome do bucket para logotipos de empresa
          .upload(filePath, companyLogoFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error("Error uploading company logo:", uploadError);
          setError(`Erro ao carregar logotipo da empresa: ${uploadError.message}`);
          setLoading(false);
          return;
        }
        // Obter a URL pública da imagem carregada
        const { data: publicUrlData } = supabase.storage
          .from('company-logos')
          .getPublicUrl(filePath);
        companyLogoUrl = publicUrlData.publicUrl;
      }

      // 4. Atualizar informações adicionais na tabela 'profiles'
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          first_name: firstName,
          last_name: lastName,
          whatsapp_contact: whatsappContact,
          nif: nif || null,
          date_of_birth: dob || null,
          company_name: companyName,
          address: address || null,
          profile_image_url: profileImageUrl, // Changed to profile_image_url
          company_logo_url: companyLogoUrl, // Adiciona a URL do logotipo da empresa
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (profileError) {
        console.error("Error updating profile data:", profileError);
        setError(`Conta criada, mas houve um erro ao salvar suas informações adicionais: ${profileError.message}`);
        setLoading(false);
        return;
      }
      setMessage('Conta criada com sucesso e informações salvas! Verifique seu e-mail para confirmar sua conta. Você será redirecionado para a página de login.')
      setTimeout(() => {
        router.push('/login')
      }, 3000)
    } else {
      setError('Ocorreu um erro inesperado ao criar a conta. Tente novamente.')
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl space-y-6">
        {" "}
        {/* Adjusted max-w and space-y */}
        <div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-gray-900">Criar Conta</h2>{" "}
          {/* Adjusted text size */}
        </div>
        <form className="mt-6 space-y-5" onSubmit={handleSignUp}>
          {" "}
          {/* Adjusted space-y */}
          {/* Seção de Informações Pessoais */}
          <div className="space-y-3">
            {" "}
            {/* Adjusted space-y */}
            <h3 className="text-lg font-semibold text-gray-800">Informações Pessoais</h3> {/* Adjusted text size */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {" "}
              {/* Adjusted gap */}
              {/* Foto de Perfil */}
              <div>
                <Label htmlFor="profile-picture">Foto de Perfil</Label>
                <div className="relative mt-1">
                  <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="profile-picture"
                    name="profile-picture"
                    type="file"
                    className="pl-10 text-sm"
                    onChange={(e) => setProfilePictureFile(e.target.files ? e.target.files[0] : null)}
                  />
                </div>
              </div>
              {/* Primeiro Nome */}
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
                    className="pl-10 text-sm" // Added text-sm
                  />
                </div>
              </div>
              {/* Último Nome */}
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
                    className="pl-10 text-sm" // Added text-sm
                  />
                </div>
              </div>
              {/* Contacto WhatsApp */}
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
                    className="pl-10 text-sm" // Added text-sm
                  />
                </div>
              </div>
              {/* NIF (opcional) */}
              <div>
                <Label htmlFor="nif">NIF (Opcional)</Label>
                <div className="relative mt-1">
                  <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="nif" name="nif" type="text" placeholder="Insira o NIF" className="pl-10 text-sm" />{" "}
                  {/* Added text-sm */}
                </div>
              </div>
              {/* Data de Nascimento */}
              <div>
                <Label htmlFor="dob">Data de Nascimento</Label>
                <div className="relative mt-1">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input id="dob" name="dob" type="date" required className="pl-10 text-sm" /> {/* Added text-sm */}
                </div>
              </div>
            </div>
          </div>
          {/* Seção de Informações da Empresa */}
          <div className="space-y-3 pt-5">
            {" "}
            {/* Adjusted space-y and pt */}
            <h3 className="text-lg font-semibold text-gray-800">Informações da Empresa</h3> {/* Adjusted text size */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {" "}
              {/* Adjusted gap */}
              {/* Empresa */}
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
                    className="pl-10 text-sm" // Added text-sm
                  />
                </div>
              </div>
              {/* Logotipo da Empresa */}
              <div>
                <Label htmlFor="company-logo">Logotipo da Empresa</Label>
                <div className="relative mt-1">
                  <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="company-logo"
                    name="company-logo"
                    type="file"
                    className="pl-10 text-sm"
                    onChange={(e) => setCompanyLogoFile(e.target.files ? e.target.files[0] : null)}
                  />
                </div>
              </div>
            </div>
          </div>
          {/* Endereço (opcional) */}
          <div className="space-y-3 pt-5">
            {" "}
            {/* Adjusted space-y and pt */}
            <h3 className="text-lg font-semibold text-gray-800">Endereço (Opcional)</h3> {/* Adjusted text size */}
            <div>
              <Label htmlFor="address">Endereço</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Textarea
                  id="address"
                  name="address"
                  placeholder="Insira o Endereço Completo"
                  rows={2} // Reduced rows
                  className="pl-10 text-sm" // Added text-sm
                />
              </div>
            </div>
          </div>
          {/* Email e Senha para Login */}
          <div className="space-y-3 pt-5">
            {" "}
            {/* Adjusted space-y and pt */}
            <h3 className="text-lg font-semibold text-gray-800">Credenciais de Acesso</h3> {/* Adjusted text size */}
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
                  className="pl-10 text-sm" // Added text-sm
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
                  className="pl-10 text-sm" // Added text-sm
                />
              </div>
            </div>
          </div>
          {/* Botão de Criar Conta */}
          <div>
            <Button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {loading ? 'A Criar Conta...' : 'Criar Conta'}
            </Button>
          </div>
        </form>
        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {message && (
          <Alert className="mt-4">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        {/* Link para Login */}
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
