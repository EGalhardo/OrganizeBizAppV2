'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import { TopHeader } from '@/components/top-header' // Import TopHeader

export default function CancelarAssinaturaPage() {
  const [reason, setReason] = useState('')
  const [feedback, setFeedback] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile() // Uso corrigido

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!confirmCancel) {
      toast({
        title: 'Confirmação Necessária',
        description: 'Por favor, confirme que deseja cancelar sua assinatura.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    // Simular uma chamada de API
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Aqui você integraria a lógica real de cancelamento de assinatura
    console.log('Motivo do cancelamento:', reason)
    console.log('Feedback adicional:', feedback)

    setLoading(false)
    toast({
      title: 'Assinatura Cancelada',
      description: 'Sua assinatura foi cancelada com sucesso. Sentimos muito em vê-lo partir!',
      variant: 'default',
    })
    // Redirecionar ou atualizar o estado da UI conforme necessário
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-100 dark:bg-gray-950">
      <TopHeader title="Cancelar Assinatura" showBackButton={true} /> {/* Adiciona o TopHeader */}
      <main className="flex flex-1 flex-col items-center justify-center p-4 md:p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Cancelar Assinatura</CardTitle>
            <CardDescription className="text-center">
              Lamentamos vê-lo partir. Por favor, nos diga o motivo do cancelamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-2">
                <Label htmlFor="reason">Motivo do Cancelamento</Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="custo">Custo muito alto</SelectItem>
                    <SelectItem value="recursos_insuficientes">Recursos insuficientes</SelectItem>
                    <SelectItem value="nao_uso">Não estou usando o suficiente</SelectItem>
                    <SelectItem value="problemas_tecnicos">Problemas técnicos/bugs</SelectItem>
                    <SelectItem value="concorrencia">Encontrei uma alternativa melhor</SelectItem>
                    <SelectItem value="outros">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="feedback">Feedback Adicional (Opcional)</Label>
                <Textarea
                  id="feedback"
                  placeholder="Compartilhe qualquer feedback que possa nos ajudar a melhorar."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="confirmCancel"
                  checked={confirmCancel}
                  onCheckedChange={(checked) => setConfirmCancel(!!checked)}
                />
                <Label htmlFor="confirmCancel" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Eu entendo que o cancelamento é irreversível e desejo prosseguir.
                </Label>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cancelando...
                  </>
                ) : (
                  'Confirmar Cancelamento'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
