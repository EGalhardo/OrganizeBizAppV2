"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { ProtectedRoute } from "@/components/auth-guard"
import {
  Bell,
  Mail,
  Globe,
  Calendar,
  Clock,
  Moon,
  Save,
  User,
  CreditCard,
  Package,
  History,
  Users,
  XCircle,
  LogOut,
  RefreshCw,
  Star,
  UserPlus,
  DollarSign,
  BarChart2,
} from "lucide-react"
import { LogoutDialog } from "@/components/dialogs/logout-dialog"
import { supabase } from "@/lib/supabase"

export default function ConfiguracaoPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [settings, setSettings] = useState({
    alertasSistema: true,
    notificacoesEmail: true,
    notificacoesNavegador: false,
    lembretesDiarios: true,
    lembretesEventos: true,
    lembretesAniversarios: false,
    modoNaoPerturbe: false,
    horarioInicio: "22:00",
    horarioFim: "07:00",
  })
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>("default")

  useEffect(() => {
    loadSettings()
    checkNotificationPermission()

    if (settings.alertasSistema) {
      setupSystemAlerts()
    }

    if (settings.lembretesDiarios) {
      setupDailyReminders()
    }

    return () => {
      clearSystemAlerts()
    }
  }, [settings.alertasSistema, settings.lembretesDiarios])

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase.from("user_settings").select("*").single()

      if (data && !error) {
        setSettings(data.settings)
      }
    } catch (error) {
      console.log("[v0] Settings not found, using defaults")
    }
  }

  const checkNotificationPermission = () => {
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission)
    }
  }

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)

      if (permission === "granted") {
        toast({
          title: "Permissão concedida",
          description: "Agora você receberá notificações do sistema.",
        })

        new Notification("OrganizeBiz", {
          body: "Notificações ativadas com sucesso!",
          icon: "/images/logomarca.jpg",
        })
      }
    }
  }

  const setupSystemAlerts = () => {
    console.log("[v0] Setting up system alerts")

    const salesChannel = supabase
      .channel("sales-alerts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "caixa_transactions" }, (payload) => {
        if (settings.alertasSistema && !isInDoNotDisturbMode()) {
          showSystemNotification(
            "Nova Venda Registrada!",
            `Venda de ${payload.new.valor} registrada com sucesso.`,
            "success",
          )
        }
      })
      .subscribe()

    const inventoryChannel = supabase
      .channel("inventory-alerts")
      .on("postgres_changes", { event: "*", schema: "public", table: "estoque_transactions" }, (payload) => {
        if (settings.alertasSistema && !isInDoNotDisturbMode()) {
          const action = payload.eventType === "INSERT" ? "adicionado" : "atualizado"
          showSystemNotification("Estoque Atualizado", `Item ${action} no estoque.`, "info")
        }
      })
      .subscribe()

    const tasksChannel = supabase
      .channel("tasks-alerts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "tarefas_agendadas" }, (payload) => {
        if (settings.lembretesEventos && !isInDoNotDisturbMode()) {
          showSystemNotification("Nova Tarefa Agendada", `Tarefa "${payload.new.titulo}" foi agendada.`, "info")
        }
      })
      .subscribe()

    window.supabaseChannels = [salesChannel, inventoryChannel, tasksChannel]
  }

  const clearSystemAlerts = () => {
    if (window.supabaseChannels) {
      window.supabaseChannels.forEach((channel) => {
        supabase.removeChannel(channel)
      })
      window.supabaseChannels = []
    }
  }

  const setupDailyReminders = () => {
    console.log("[v0] Setting up daily reminders")

    const reminderInterval = setInterval(
      async () => {
        if (settings.lembretesDiarios && !isInDoNotDisturbMode()) {
          await checkPendingTasks()
        }
      },
      60 * 60 * 1000,
    ) // Every hour

    window.reminderInterval = reminderInterval
  }

  const checkPendingTasks = async () => {
    try {
      const today = new Date().toISOString().split("T")[0]
      const { data: tasks } = await supabase
        .from("tarefas_agendadas")
        .select("*")
        .eq("data_agendada", today)
        .eq("status", "pendente")

      if (tasks && tasks.length > 0) {
        showSystemNotification(
          "Tarefas Pendentes",
          `Você tem ${tasks.length} tarefa(s) pendente(s) para hoje.`,
          "warning",
        )
      }
    } catch (error) {
      console.log("[v0] Error checking pending tasks:", error)
    }
  }

  const isInDoNotDisturbMode = () => {
    if (!settings.modoNaoPerturbe) return false

    const now = new Date()
    const currentTime = now.getHours() * 60 + now.getMinutes()

    const [startHour, startMin] = settings.horarioInicio.split(":").map(Number)
    const [endHour, endMin] = settings.horarioFim.split(":").map(Number)

    const startTime = startHour * 60 + startMin
    const endTime = endHour * 60 + endMin

    if (startTime > endTime) {
      return currentTime >= startTime || currentTime <= endTime
    } else {
      return currentTime >= startTime && currentTime <= endTime
    }
  }

  const showSystemNotification = (
    title: string,
    message: string,
    type: "success" | "info" | "warning" | "error" = "info",
  ) => {
    if (settings.notificacoesNavegador && notificationPermission === "granted") {
      new Notification(title, {
        body: message,
        icon: "/images/logomarca.jpg",
        badge: "/images/logomarca.jpg",
      })
    }

    toast({
      title,
      description: message,
      variant: type === "error" ? "destructive" : "default",
    })

    if (settings.notificacoesEmail) {
      sendEmailNotification(title, message)
    }
  }

  const sendEmailNotification = async (title: string, message: string) => {
    try {
      console.log("[v0] Sending email notification:", { title, message })
    } catch (error) {
      console.log("[v0] Error sending email notification:", error)
    }
  }

  const handleToggle = async (key: string) => {
    const newValue = !settings[key as keyof typeof settings]

    setSettings((prev) => ({
      ...prev,
      [key]: newValue,
    }))

    if (key === "notificacoesNavegador" && newValue) {
      if (notificationPermission !== "granted") {
        await requestNotificationPermission()
      }
    }

    if (key === "alertasSistema") {
      if (newValue) {
        setupSystemAlerts()
        showSystemNotification(
          "Alertas Ativados",
          "Você receberá notificações em tempo real sobre eventos do sistema.",
          "success",
        )
      } else {
        clearSystemAlerts()
      }
    }

    if (key === "lembretesDiarios") {
      if (newValue) {
        setupDailyReminders()
      } else if (window.reminderInterval) {
        clearInterval(window.reminderInterval)
      }
    }
  }

  const handleTimeChange = (key: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleSave = async () => {
    try {
      const { error } = await supabase.from("user_settings").upsert({
        user_id: "current-user",
        settings: settings,
        updated_at: new Date().toISOString(),
      })

      if (error) throw error

      toast({
        title: "Configurações salvas",
        description: "Suas preferências foram atualizadas com sucesso.",
      })

      if (settings.alertasSistema) {
        setupSystemAlerts()
      } else {
        clearSystemAlerts()
      }

      console.log("[v0] Settings saved successfully:", settings)
    } catch (error) {
      console.error("[v0] Error saving settings:", error)
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const handleLogout = () => {
    setIsLogoutDialogOpen(true)
  }

  const confirmLogout = () => {
    clearSystemAlerts()
    if (window.reminderInterval) {
      clearInterval(window.reminderInterval)
    }

    console.log("Usuário deslogado.")
    setIsLogoutDialogOpen(false)
    router.push("/login")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Configuração" showBackButton={false} />
        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            <div className="space-y-6">
              <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <Bell className="w-4 h-4 text-white" />
                    </div>
                    Alertas e lembretes:
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-blue-50 hover:to-white hover:border-blue-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Bell className="w-5 h-5 text-blue-600" />
                        <Label className="text-base font-semibold text-gray-800">Alertas do Sistema</Label>
                        {settings.alertasSistema && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">ATIVO</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Notificações push em tempo real
                        <br />
                        Receba avisos sobre vendas, metas alcançadas, alterações de estoque, tarefas vencidas e
                        pagamentos pendentes.
                      </p>
                    </div>
                    <Switch
                      checked={settings.alertasSistema}
                      onCheckedChange={() => handleToggle("alertasSistema")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>

                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-green-50 hover:to-white hover:border-green-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Mail className="w-5 h-5 text-green-600" />
                        <Label className="text-base font-semibold text-gray-800">Notificações por e-mail</Label>
                        {settings.notificacoesEmail && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">ATIVO</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Receba relatórios semanais e alertas importantes por email, incluindo resumos de vendas e
                        lembretes de tarefas.
                      </p>
                    </div>
                    <Switch
                      checked={settings.notificacoesEmail}
                      onCheckedChange={() => handleToggle("notificacoesEmail")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>

                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-purple-50 hover:to-white hover:border-purple-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Globe className="w-5 h-5 text-purple-600" />
                        <Label className="text-base font-semibold text-gray-800">Notificações no navegador</Label>
                        {settings.notificacoesNavegador && notificationPermission === "granted" && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">ATIVO</span>
                        )}
                        {settings.notificacoesNavegador && notificationPermission !== "granted" && (
                          <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                            PERMISSÃO NECESSÁRIA
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Receba notificações desktop mesmo quando o app não estiver aberto. Requer permissão do
                        navegador.
                      </p>
                    </div>
                    <Switch
                      checked={settings.notificacoesNavegador}
                      onCheckedChange={() => handleToggle("notificacoesNavegador")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-white" />
                    </div>
                    Lembretes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-orange-50 hover:to-white hover:border-orange-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar className="w-5 h-5 text-orange-600" />
                        <Label className="text-base font-semibold text-gray-800">Lembretes diários</Label>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Seja lembrado das tarefas pendentes para manter a gestão em dia.
                      </p>
                    </div>
                    <Switch
                      checked={settings.lembretesDiarios}
                      onCheckedChange={() => handleToggle("lembretesDiarios")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>

                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-teal-50 hover:to-white hover:border-teal-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="w-5 h-5 text-teal-600" />
                        <Label className="text-base font-semibold text-gray-800">Lembretes de eventos</Label>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Receba avisos sobre reuniões, prazos de entrega e compromissos com fornecedores ou clientes.
                      </p>
                    </div>
                    <Switch
                      checked={settings.lembretesEventos}
                      onCheckedChange={() => handleToggle("lembretesEventos")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>

                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-pink-50 hover:to-white hover:border-pink-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar className="w-5 h-5 text-pink-600" />
                        <Label className="text-base font-semibold text-gray-800">Lembretes de aniversários</Label>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Celebre datas importantes dos seus clientes e fornecedores — seja notificado com antecedência.
                      </p>
                    </div>
                    <Switch
                      checked={settings.lembretesAniversarios}
                      onCheckedChange={() => handleToggle("lembretesAniversarios")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
                      <Moon className="w-4 h-4 text-white" />
                    </div>
                    Horários de Silêncio
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-indigo-50 hover:to-white hover:border-indigo-100 transition-colors duration-200 hover:shadow-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Moon className="w-5 h-5 text-indigo-600" />
                        <Label className="text-base font-semibold text-gray-800">Modo não perturbe</Label>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        Silencie todas as notificações em horários definidos por si, para garantir o seu descanso ou
                        foco total.
                      </p>
                    </div>
                    <Switch
                      checked={settings.modoNaoPerturbe}
                      onCheckedChange={() => handleToggle("modoNaoPerturbe")}
                      className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                    />
                  </div>

                  {settings.modoNaoPerturbe && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white border border-gray-200">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Início:</Label>
                        <Input
                          type="time"
                          value={settings.horarioInicio}
                          onChange={(e) => handleTimeChange("horarioInicio", e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Fim:</Label>
                        <Input
                          type="time"
                          value={settings.horarioFim}
                          onChange={(e) => handleTimeChange("horarioFim", e.target.value)}
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    Configurações da Conta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/informacoes-pessoais" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <User className="w-5 h-5 mr-3 text-purple-600" />
                      Informações Pessoais
                    </Button>
                  </Link>
                  <Link href="/metodo-de-pagamento" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <CreditCard className="w-5 h-5 mr-3 text-purple-600" />
                      Método de Pagamento
                    </Button>
                  </Link>
                  <Link href="/plano-atual" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <Package className="w-5 h-5 mr-3 text-purple-600" />
                      Plano Atual
                    </Button>
                  </Link>
                  <Link href="/renovar-assinatura" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <RefreshCw className="w-5 h-5 mr-3 text-purple-600" />
                      Renovar Assinatura
                    </Button>
                  </Link>
                  <Link href="/assinatura" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <Star className="w-5 h-5 mr-3 text-purple-600" />
                      Gerenciar Planos
                    </Button>
                  </Link>
                  <Link href="/historico-cobranca" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <History className="w-5 h-5 mr-3 text-purple-600" />
                      Histórico de Cobrança
                    </Button>
                  </Link>
                  <Link href="/afiliados" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <Users className="w-5 h-5 mr-3 text-purple-600" />
                      Afiliados
                    </Button>
                  </Link>
                  <Link href="/indicados" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <UserPlus className="w-5 h-5 mr-3 text-purple-600" />
                      Meus Indicados
                    </Button>
                  </Link>
                  <Link href="/total-ganho" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <DollarSign className="w-5 h-5 mr-3 text-purple-600" />
                      Total Ganho
                    </Button>
                  </Link>
                  <Link href="/rendimento-mensal" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-purple-50 hover:border-purple-100 transition-colors duration-200 bg-transparent"
                    >
                      <BarChart2 className="w-5 h-5 mr-3 text-purple-600" />
                      Rendimento Mensal
                    </Button>
                  </Link>
                  <Link href="/cancelar-assinatura" passHref>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-red-50 hover:border-red-100 transition-colors duration-200 text-red-600 bg-transparent"
                    >
                      <XCircle className="w-5 h-5 mr-3" />
                      Cancelar Assinatura
                    </Button>
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="w-full justify-start text-base h-12 border-[#D1D5DB] hover:bg-red-50 hover:border-red-100 transition-colors duration-200 text-red-600 bg-transparent"
                  >
                    <LogOut className="w-5 h-5 mr-3" />
                    Sair
                  </Button>
                </CardContent>
              </Card>

              <div className="flex justify-center pt-4">
                <Button
                  onClick={handleSave}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Salvar Configurações
                </Button>
              </div>
            </div>
          </main>
        </div>
        <div className="lg:hidden">
          <BottomNav />
        </div>

        <LogoutDialog
          isOpen={isLogoutDialogOpen}
          onClose={() => setIsLogoutDialogOpen(false)}
          onConfirm={confirmLogout}
        />
      </div>
    </ProtectedRoute>
  )
}
