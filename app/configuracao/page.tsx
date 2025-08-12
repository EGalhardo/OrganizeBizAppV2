"use client"

import { useState } from "react"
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
import { useApp, useAuth } from "@/lib/contexts/app-context"
import { dataSyncManager } from "@/lib/utils/data-sync"

export default function ConfiguracaoPage() {
  const router = useRouter()
  const { user, refreshUserData } = useAuth()
  const { updateBusinessData } = useApp()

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

  const handleToggle = (key: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }))
  }

  const handleTimeChange = (key: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleSave = async () => {
    try {
      await dataSyncManager.batchUpdate([
        {
          table: "user_settings",
          operation: "update",
          data: settings,
          id: user?.id,
        },
      ])

      dataSyncManager.syncPageData("configuracao", ["informacoes-pessoais", "mensagens", "assistencia-ia"], {
        settings,
      })

      await refreshUserData()

      alert("Configurações salvas com sucesso!")
    } catch (error) {
      console.error("Erro ao salvar configurações:", error)
      alert("Erro ao salvar configurações. Tente novamente.")
    }
  }

  const handleLogout = () => {
    setIsLogoutDialogOpen(true)
  }

  const confirmLogout = () => {
    // Implementar a lógica de logout aqui (ex: limpar token, redirecionar)
    console.log("Usuário deslogado.")
    setIsLogoutDialogOpen(false)
    router.push("/login") // Redireciona para a página de login após o logout
  }

  return (
    <div className="min-h-screen bg-white">
      <TopHeader title="Configuração" showBackButton={false} />
      <div className="flex">
        {/* Sidebar for desktop */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Main content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="space-y-6">
            {/* Alertas e Lembretes Section */}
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
                {/* Alertas do Sistema */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-blue-50 hover:to-white hover:border-blue-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Bell className="w-5 h-5 text-blue-600" />
                      <Label className="text-base font-semibold text-gray-800">Alertas do Sistema</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Notificações push
                      <br />
                      Receba avisos importantes em tempo real, como vendas concluídas, metas alcançadas e alterações de
                      estoque.
                    </p>
                  </div>
                  <Switch
                    checked={settings.alertasSistema}
                    onCheckedChange={() => handleToggle("alertasSistema")}
                    className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                  />
                </div>

                {/* Notificações por e-mail */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-green-50 hover:to-white hover:border-green-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Mail className="w-5 h-5 text-green-600" />
                      <Label className="text-base font-semibold text-gray-800">Notificações por e-mail</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Receba relatórios semanais com os principais dados do seu negócio, diretamente no seu e-mail.
                    </p>
                  </div>
                  <Switch
                    checked={settings.notificacoesEmail}
                    onCheckedChange={() => handleToggle("notificacoesEmail")}
                    className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                  />
                </div>

                {/* Notificações no navegador */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-purple-50 hover:to-white hover:border-purple-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Globe className="w-5 h-5 text-purple-600" />
                      <Label className="text-base font-semibold text-gray-800">Notificações no navegador</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Se estiver a usar o app via navegador, será alertado imediatamente sobre atualizações relevantes
                      da sua empresa.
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

            {/* Lembretes Section */}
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
                {/* Lembretes diários */}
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

                {/* Lembretes de eventos */}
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

                {/* Lembretes de aniversários */}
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

            {/* Horários de Silêncio Section */}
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
                {/* Modo não perturbe */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-indigo-50 hover:to-white hover:border-indigo-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Moon className="w-5 h-5 text-indigo-600" />
                      <Label className="text-base font-semibold text-gray-800">Modo não perturbe</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Silencie todas as notificações em horários definidos por si, para garantir o seu descanso ou foco
                      total.
                    </p>
                  </div>
                  <Switch
                    checked={settings.modoNaoPerturbe}
                    onCheckedChange={() => handleToggle("modoNaoPerturbe")}
                    className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                  />
                </div>

                {/* Horários */}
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

            {/* Configurações da Conta Section */}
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

            {/* Save Button */}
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
      {/* Bottom navigation for mobile */}
      <div className="lg:hidden">
        <BottomNav />
      </div>

      <LogoutDialog
        isOpen={isLogoutDialogOpen}
        onClose={() => setIsLogoutDialogOpen(false)}
        onConfirm={confirmLogout}
      />
    </div>
  )
}
