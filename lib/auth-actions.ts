"use server"

import { createServerSupabaseClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function signUp(formData: FormData) {
  const supabase = createServerSupabaseClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const firstName = formData.get("first-name") as string
  const lastName = formData.get("last-name") as string
  const whatsappContact = formData.get("whatsapp-contact") as string
  const company = formData.get("company") as string
  const nif = formData.get("nif") as string
  const dob = formData.get("dob") as string
  const address = formData.get("address") as string

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo:
        process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${process.env.NEXT_PUBLIC_BASE_URL}/inicio`,
      data: {
        first_name: firstName,
        last_name: lastName,
        whatsapp_contact: whatsappContact,
        company,
        nif,
        date_of_birth: dob,
        address,
      },
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  redirect("/login?message=Verifique seu email para confirmar a conta")
}

export async function signIn(formData: FormData) {
  const supabase = createServerSupabaseClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw new Error(error.message)
  }

  redirect("/inicio")
}

export async function resetPassword(formData: FormData) {
  const supabase = createServerSupabaseClient()

  const email = formData.get("email") as string

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password/confirm`,
  })

  if (error) {
    throw new Error(error.message)
  }

  redirect("/login?message=Verifique seu email para redefinir a senha")
}

export async function signOut() {
  const supabase = createServerSupabaseClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    throw new Error(error.message)
  }

  redirect("/")
}
