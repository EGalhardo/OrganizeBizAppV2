'use server'

interface LoginResult {
  success: boolean
  message: string
}

export async function loginUser(formData: FormData): Promise<LoginResult> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // Simulate a delay for network request
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Simulate authentication logic
  if (email === 'test@example.com' && password === 'password123') {
    return { success: true, message: 'Login realizado com sucesso!' }
  } else {
    return { success: false, message: 'Dados incorretos. Tente novamente!' }
  }
}
