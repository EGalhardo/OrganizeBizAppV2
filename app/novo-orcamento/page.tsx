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

export default function NovoOrcamentoPage() {
  const [clientName, setClientName] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientName || !description || !amount) {
      toast({
        title: 'Campos Obrigatórios',
        description: 'Por favor, preencha todos os campos do orçamento.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log('Nome do Cliente:', clientName)
    console.log('Descrição:', description)
    console.log('Valor:', amount)

    setLoading(false)
    toast({
      title: 'Orçamento Criado',
      description: 'Novo orçamento criado com sucesso!',
      variant: 'default',
    })
    setClientName('')
    setDescription('')
    setAmount('')
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Novo Orçamento" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Criar Novo Orçamento</CardTitle>
              <CardDescription className="text-gray-600">
                Preencha os detalhes para criar um novo orçamento para seu cliente.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="clientName" className="text-base font-semibold text-gray-700">
                    Nome do Cliente
                  </Label>
                  <Input
                    id="clientName"
                    placeholder="Nome completo do cliente"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-base font-semibold text-gray-700">
                    Descrição do Serviço/Produto
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Detalhes do que será orçado"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-base font-semibold text-gray-700">
                    Valor Total (KZ)
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Ex: 15000.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    'Criar Orçamento'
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
