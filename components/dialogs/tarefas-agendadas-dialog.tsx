"use client"

import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, User, Briefcase, AlertCircle } from "lucide-react"
import type { TarefaAgendada } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TarefasAgendadasDialogProps {
  isOpen: boolean
  onClose: () => void
  tasks: TarefaAgendada[]
  date: Date | undefined
}

export function TarefasAgendadasDialog({ isOpen, onClose, tasks, date }: TarefasAgendadasDialogProps) {
  const getDepartmentColor = (department: string) => {
    switch (department) {
      case "Caixa":
        return "bg-purple-100 text-purple-800"
      case "Estoque":
        return "bg-blue-100 text-blue-800"
      case "Clientes":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: "high" | "medium" | "low") => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const employeeName = tasks.length > 0 ? tasks[0].employee : "Funcionário"

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[475px] p-6 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl">
        <DialogHeader className="border-b pb-4 mb-4">
          <DialogTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <User className="h-6 w-6 text-blue-600" />
            Tarefas de {employeeName}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Detalhes das tarefas agendadas para {employeeName} em{" "}
            {date ? format(date, "PPP", { locale: ptBR }) : "data selecionada"}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {tasks.length === 0 ? (
            <p className="text-center text-gray-500">Nenhuma tarefa encontrada para este funcionário nesta data.</p>
          ) : (
            tasks.map((task) => (
              <Card key={task.id} className="border-l-4 border-l-blue-500 shadow-md">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className={getDepartmentColor(task.department)}>
                      <Briefcase className="h-3 w-3 mr-1" />
                      {task.department}
                    </Badge>
                    <Badge variant="outline" className={cn("font-medium", getPriorityColor(task.priority))}>
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Prioridade: {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Média" : "Baixa"}
                    </Badge>
                  </div>
                  <p className="text-base font-semibold text-gray-900">{task.description}</p>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2 text-gray-500" />
                    Horário: {task.time}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
