"use client"

import { useState, useEffect } from "react" // Ensure useEffect is imported
import { CalendarIcon, Plus, Clock, ChevronLeft, ChevronRight, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TarefasAgendadasDialog } from "@/components/dialogs/tarefas-agendadas-dialog"
import type { TarefaAgendada } from "@/lib/types"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function TarefasAgendadasPage() {
  const isMobile = useIsMobile()
  const [currentDate, setCurrentDate] = useState(new Date(2024, 5, 16))
  const [selectedDate, setSelectedDate] = useState(16)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogTasks, setDialogTasks] = useState<TarefaAgendada[]>([])
  const [taskToDeleteId, setTaskToDeleteId] = useState<number | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  // Mock data for scheduled tasks
  const [tasks, setTasks] = useState<TarefaAgendada[]>([
    {
      id: 1,
      employee: "Monica",
      department: "Caixa",
      time: "9-10h",
      description: "Verificação entrada e saída de caixa e enviar o relatório completo para área de R.H.",
      priority: "high",
    },
    {
      id: 2,
      employee: "Pedro",
      department: "Estoque",
      time: "9-10h",
      description: "Verificação entrada e saída de caixa e enviar o relatório completo para área de R.H.",
      priority: "medium",
    },
    {
      id: 3,
      employee: "Lucas",
      department: "Clientes",
      time: "9-10h",
      description: "Atendimento e suporte aos clientes, resolução de dúvidas e acompanhamento de pedidos.",
      priority: "low",
    },
    {
      id: 4,
      employee: "Monica",
      department: "Clientes",
      time: "11-12h",
      description: "Reunião com cliente X para acompanhamento de projeto.",
      priority: "high",
    },
  ])

  const handleDeleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id))
    setTaskToDeleteId(null) // Reset the ID after deletion
  }

  const scheduledDates = [11, 16, 21] // Dates with tasks for calendar dots
  const tasksForSelectedDate = tasks.filter(
    (task) => true, // In a real app, you'd filter by selectedDate
  )

  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ]

  const dayNames = ["D", "S", "T", "Q", "Q", "S", "S"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      const prevMonthDay = new Date(year, month, 0 - (startingDayOfWeek - 1 - i)).getDate()
      days.push({ day: prevMonthDay, isCurrentMonth: false })
    }

    // Add days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ day, isCurrentMonth: true })
    }

    return days
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const formatSelectedDate = () => {
    const months = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ]
    return `${selectedDate} de ${months[currentDate.getMonth()]}, ${currentDate.getFullYear()}`
  }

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

  const handleTaskCardClick = (employeeName: string) => {
    const tasksForEmployee = tasks.filter((task) => task.employee === employeeName)
    setDialogTasks(tasksForEmployee)
    setIsDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Tarefas Agendadas" />

      <div className="flex">
        <div className="hidden lg:block">
          <Sidebar activeTab="tarefas-agendadas" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Calendar Card */}
            <Card className="shadow-lg border border-[#D1D5DB] bg-white/90 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigateMonth("prev")}
                      className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigateMonth("next")}
                      className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Day Names */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map((day, index) => (
                    <div key={index} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {getDaysInMonth(currentDate).map((dateObj, index) => {
                    const isScheduled = dateObj.isCurrentMonth && scheduledDates.includes(dateObj.day)
                    const isSelected = dateObj.isCurrentMonth && dateObj.day === selectedDate

                    return (
                      <button
                        key={index}
                        onClick={() => dateObj.isCurrentMonth && setSelectedDate(dateObj.day)}
                        className={`
                        h-10 w-10 rounded-full text-sm font-medium transition-all duration-200
                        ${dateObj.isCurrentMonth ? "text-gray-900 hover:bg-blue-50" : "text-gray-400"}
                        ${isScheduled && !isSelected ? "bg-blue-500 text-white hover:bg-blue-600" : ""}
                        ${isSelected ? "bg-blue-600 text-white ring-2 ring-blue-200" : ""}
                      `}
                      >
                        {dateObj.day}
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Selected Date and Tasks */}
            <div className="space-y-4">
              {/* Date Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-blue-500" />
                  {formatSelectedDate()}
                </h3>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {tasksForSelectedDate.map((task) => (
                  <Card
                    key={task.id}
                    className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow duration-200"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2" onClick={() => handleTaskCardClick(task.employee)}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-gray-900">{task.employee}</h4>
                            <Badge variant="secondary" className={getDepartmentColor(task.department)}>
                              {task.department}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
                            <Clock className="h-3 w-3 mr-1" />
                            {task.time}
                          </Badge>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                onClick={(e) => {
                                  e.stopPropagation() // Prevent card click from firing
                                  setTaskToDeleteId(task.id)
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmação para Eliminar</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza de que deseja eliminar esta tarefa? Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => taskToDeleteId && handleDeleteTask(taskToDeleteId)}>
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Empty State */}
              {tasksForSelectedDate.length === 0 && (
                <Card className="border-dashed border-2 border-gray-200 hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-8 text-center">
                    <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma tarefa agendada</h3>
                    <p className="text-gray-500 mb-4">Não há tarefas agendadas para esta data.</p>
                    <Button className="bg-blue-500 hover:bg-blue-600">
                      <Plus className="h-4 w-4 mr-2" />
                      Agendar Tarefa
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-[#2563eb] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">{scheduledDates.length}</div>
                  <div className="text-sm text-white">Dias com Tarefas</div>
                </CardContent>
              </Card>

              <Card className="bg-[#16a34a] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">{tasksForSelectedDate.length}</div>
                  <div className="text-sm text-white">Tarefas Hoje</div>
                </CardContent>
              </Card>

              <Card className="bg-[#9333ea] border-0 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {new Set(tasksForSelectedDate.map((t) => t.employee)).size}
                  </div>
                  <div className="text-sm text-white">Funcionários</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <div className="lg:hidden">
        <BottomNav />
      </div>

      {/* O novo diálogo de Tarefas Agendadas */}
      <TarefasAgendadasDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        tasks={dialogTasks}
        date={currentDate}
      />
    </div>
  )
}
