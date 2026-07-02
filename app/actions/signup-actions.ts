"use server"

import { createClient } from "@/lib/supabase/server"

export async function signupAction(formData: FormData) {
  try {
    const supabase = createClient()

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
    const affiliateCode = formData.get("affiliate-code") as string

    if (!email || !password || !firstName || !lastName || !whatsappContact || !empresaName) {
      return {
        success: false,
        error: "Todos os campos obrigatórios devem ser preenchidos.",
      }
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return {
        success: false,
        error: "Formato de email inválido.",
      }
    }

    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/
    if (!passwordRegex.test(password)) {
      return {
        success: false,
        error:
          "A senha deve ter pelo menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos especiais.",
      }
    }

    // WhatsApp validation
    const cleanWhatsApp = whatsappContact.replace(/\s+/g, "")
    const whatsappRegex = /^(\+351|351)?[0-9]{9}$/
    if (!whatsappRegex.test(cleanWhatsApp)) {
      return {
        success: false,
        error: "Número de WhatsApp inválido. Use o formato português: +351 912 345 678",
      }
    }

    // NIF validation (if provided)
    if (nif) {
      const cleanNIF = nif.replace(/\s+/g, "")
      if (!/^\d{9}$/.test(cleanNIF)) {
        return {
          success: false,
          error: "NIF deve ter exatamente 9 dígitos.",
        }
      }
    }

    const sanitizedData = {
      email: email.toLowerCase().trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      whatsappContact: whatsappContact.trim(),
      empresaName: empresaName.trim(),
      address: address?.trim() || null,
      nif: nif?.trim() || null,
    }

    // 2. Registrar credenciais na tabela auth.users
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: sanitizedData.email,
      password,
      options: {
        data: {
          first_name: sanitizedData.firstName,
          last_name: sanitizedData.lastName,
        },
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
          `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/inicio`,
      },
    })

    if (authError) {
      console.error("Erro na autenticação:", authError)
      if (authError.message.includes("already registered")) {
        return {
          success: false,
          error: "Este email já está registado. Tente fazer login ou use outro email.",
        }
      } else if (authError.message.includes("weak password")) {
        return {
          success: false,
          error: "A senha é muito fraca. Use pelo menos 8 caracteres com maiúsculas, minúsculas, números e símbolos.",
        }
      } else if (authError.message.includes("invalid email")) {
        return {
          success: false,
          error: "O formato do email é inválido.",
        }
      }
      return {
        success: false,
        error: "Erro na criação da conta. Verifique os seus dados e tente novamente.",
      }
    }

    if (!authData.user) {
      return {
        success: false,
        error: "Erro na criação da conta. Tente novamente.",
      }
    }

    // 3. Registrar dados do perfil na tabela profiles
    const profileData = {
      id: authData.user.id,
      first_name: sanitizedData.firstName,
      last_name: sanitizedData.lastName,
      whatsapp_contact: sanitizedData.whatsappContact,
      nif: sanitizedData.nif,
      date_of_birth: dateOfBirth || null,
      company_name: sanitizedData.empresaName,
      address: sanitizedData.address,
      profile_picture_url: profileImageUrl || null,
      company_logo_url: companyLogoUrl || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (affiliateCode) {
      console.log("[v0] Processing affiliate referral for code:", affiliateCode)

      const { data: affiliateData, error: affiliateError } = await supabase
        .from("affiliates")
        .select("id, user_id, affiliate_code, status")
        .eq("affiliate_code", affiliateCode)
        .eq("status", "active")
        .single()

      if (affiliateData && !affiliateError) {
        console.log("[v0] Found active affiliate:", affiliateData.id)

        const { error: referralError } = await supabase.from("affiliate_referrals").insert({
          affiliate_id: affiliateData.id,
          referred_user_id: authData.user.id,
          affiliate_code: affiliateCode,
          status: "pending", // Will be updated to 'converted' when user subscribes
          created_at: new Date().toISOString(),
        })

        if (referralError) {
          console.error("[v0] Error creating affiliate referral:", referralError)
        } else {
          console.log("[v0] Affiliate referral created successfully")

          await supabase
            .from("affiliates")
            .update({
              total_referrals: affiliateData.total_referrals + 1,
              updated_at: new Date().toISOString(),
            })
            .eq("id", affiliateData.id)

          await supabase.from("affiliate_earnings").insert({
            affiliate_id: affiliateData.id,
            earning_type: "referral_bonus",
            amount: 50.0, // 50 AOA signup bonus
            description: "Bónus por novo registo via link de afiliado",
            status: "pending",
            earned_date: new Date().toISOString(),
          })
        }
      } else {
        console.error("[v0] Affiliate not found or inactive for code:", affiliateCode, affiliateError)
      }
    }

    const { error: profileError } = await supabase.from("profiles").insert(profileData)

    if (profileError) {
      console.error("Erro ao criar perfil:", profileError)
      try {
        await supabase.auth.admin.deleteUser(authData.user.id)
      } catch (cleanupError) {
        console.error("Erro na limpeza do usuário:", cleanupError)
      }
      return {
        success: false,
        error: "Erro ao criar o perfil do usuário. Tente novamente.",
      }
    }

    // 4. Criar sessão e redirecionar
    return {
      success: true,
      message: authData.user.email_confirmed_at
        ? "Conta criada com sucesso!"
        : "Conta criada! Verifique o seu email para confirmar a conta.",
    }
  } catch (error) {
    console.error("Erro no signup:", error)
    return {
      success: false,
      error: "Erro inesperado no servidor. Tente novamente mais tarde.",
    }
  }
}
