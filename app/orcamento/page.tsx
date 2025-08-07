'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TopHeader } from '@/components/top-header'
import { Sidebar } from '@/components/sidebar'
import { BottomNav } from '@/components/bottom-nav'
import { useIsMobile } from '@/hooks/use-mobile' // Corrected import
import { toast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function OrcamentoPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery) {
      toast({
        title: 'Pesquisa Vazia',
        description: 'Por favor, digite algo para pesquisar.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    // Simulate API call for search
    await new Promise((resolve) => setTimeout(resolve, 1500))

    console.log('Pesquisando por:', searchQuery)
    
    setLoading(false)
    toast({
      title: 'Pesquisa Concluída',
      description: `Resultados para "${searchQuery}" carregados.`,
      variant: 'default',
    })
    // Here you would display search results
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Orçamentos" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Gerenciar Orçamentos</CardTitle>
              <CardDescription className="text-gray-600">
                Visualize, edite ou crie novos orçamentos para seus clientes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search" className="text-base font-semibold text-gray-700">
                    Pesquisar Orçamento
                  </Label>
                  <Input
                    id="search"
                    placeholder="Digite o nome do cliente ou ID do orçamento"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Pesquisando...
                    </>
                  ) : (
                    'Pesquisar'
                  )}
                </Button>
              </form>

              <div className="mt-8 space-y-4">
                <h2 className="text-xl font-bold text-gray-800">Orçamentos Recentes</h2>
                {/* Placeholder for a list of recent budgets */}
                <div className="border rounded-lg p-4 text-center text-gray-500">
                  Nenhum orçamento recente para exibir. Crie um novo!
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                  Criar Novo Orçamento
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
