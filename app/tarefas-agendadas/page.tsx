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

export default function TarefasAgendadasPage() {
  const [taskName, setTaskName] = useState('')
  const [taskDescription, setTaskDescription] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [loading, setLoading] = useState(false)
  const isMobile = useIsMobile()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskName || !scheduledDate) {
      toast({
        title: 'Campos Obrigatórios',
        description: 'Por favor, preencha o nome da tarefa e a data agendada.',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log('Nome da Tarefa:', taskName)
    console.log('Descrição da Tarefa:', taskDescription)
    console.log('Data Agendada:', scheduledDate)

    setLoading(false)
    toast({
      title: 'Tarefa Agendada',
      description: 'Nova tarefa agendada com sucesso!',
      variant: 'default',
    })
    setTaskName('')
    setTaskDescription('')
    setScheduledDate('')
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <TopHeader title="Tarefas Agendadas" />
      <div className="flex flex-1">
        {!isMobile && <Sidebar />}
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex justify-center items-start">
          <Card className="w-full max-w-2xl shadow-lg border border-[#D1D5DB]">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Agendar Nova Tarefa</CardTitle>
              <CardDescription className="text-gray-600">
                Crie e agende tarefas para organizar seu dia a dia.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="taskName" className="text-base font-semibold text-gray-700">
                    Nome da Tarefa
                  </Label>
                  <Input
                    id="taskName"
                    placeholder="Ex: Ligar para o cliente X"
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="taskDescription" className="text-base font-semibold text-gray-700">
                    Descrição (Opcional)
                  </Label>
                  <Textarea
                    id="taskDescription"
                    placeholder="Detalhes adicionais sobre a tarefa..."
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="scheduledDate" className="text-base font-semibold text-gray-700">
                    Data e Hora Agendada
                  </Label>
                  <Input
                    id="scheduledDate"
                    type="datetime-local"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Agendando...
                    </>
                  ) : (
                    'Agendar Tarefa'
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
