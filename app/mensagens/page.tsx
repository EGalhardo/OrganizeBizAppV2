'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TopHeader } from '@/components/top-header'
import { Sidebar } from '@/components/sidebar'
import { BottomNav } from '@/components/bottom-nav'
import { useIsMobile } from '@/hooks/use-mobile' // Corrected import
import { toast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function MensagensPage() {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || !message) {
      toast({
        title: 'Campos Obrigatórios',
        description: 'Por favor, preencha o assunto e a mensagem.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log('Assunto:', subject)
    console.log('Mensagem:', message)

    setLoading(false)
    toast({
      title: 'Mensagem Enviada',
      description: 'Sua mensagem foi enviada com sucesso!',
      variant: 'default',
    })
    setSubject('')
    setMessage('')
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Mensagens" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Enviar Mensagem</CardTitle>
              <CardDescription className="text-gray-600">
                Envie uma mensagem para nossa equipe de suporte ou para outros usuários.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-base font-semibold text-gray-700">
                    Assunto
                  </Label>
                  <Input
                    id="subject"
                    placeholder="Digite o assunto da sua mensagem"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-base font-semibold text-gray-700">
                    Mensagem
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Escreva sua mensagem aqui..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={8}
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    'Enviar Mensagem'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
