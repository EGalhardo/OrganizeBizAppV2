"use server"

import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function signupAction(formData: FormData) {
  try {
    // 1. Extrair dados do formulário
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const firstName = formData.get("first-name") as string
    const lastName = formData.get("last-name") as string
    const whatsappContact = formData.get("whatsapp-contact") as string
    const nif = formData.get("nif") as string
    const dateOfBirth = formData.get("dob") as string
    const empresaName = formData.get("company") as string
    const address = formData.get("address") as string
    const profileImageUrl = formData.get("profile-image-url") as string
    const companyLogoUrl = formData.get("company-logo-url") as string

    // Validações básicas
    if (!email || !password || !firstName || !lastName || !whatsappContact || !empresaName) {
      return {
        success: false,
        error: "Seus dados estão incorretos!",
      }
    }

    // 2. Registrar credenciais na tabela auth.users
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    })

    if (authError) {
      console.error("Erro na autenticação:", authError)
      return {
        success: false,
        error: "Seus dados estão incorretos!",
      }
    }

    if (!authData.user) {
      return {
        success: false,
        error: "Seus dados estão incorretos!",
      }
    }

    // 3. Registrar dados do perfil na tabela profiles
    const { error: profileError } = await supabase.from("profiles").insert({
      id: authData.user.id,
      first_name: firstName,
      last_name: lastName,
      whatsapp_contact: whatsappContact,
      nif: nif || null,
      date_of_birth: dateOfBirth || null,
      empresa_name: empresaName,
      address: address || null,
      profile_picture_url: profileImageUrl || null,
      company_logo_url: companyLogoUrl || null,
      email: email,
    })

    if (profileError) {
      console.error("Erro ao criar perfil:", profileError)
      // Se falhar ao criar perfil, deletar usuário da auth
      await supabase.auth.admin.deleteUser(authData.user.id)
      return {
        success: false,
        error: "Seus dados estão incorretos!",
      }
    }

    // 4. Criar sessão e redirecionar
    return {
      success: true,
      message: "Conta criada com sucesso!",
    }
  } catch (error) {
    console.error("Erro no signup:", error)
    return {
      success: false,
      error: "Seus dados estão incorretos!",
    }
  }
}
