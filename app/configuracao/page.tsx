"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
  Banknote,
  Settings,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { LogoutDialog } from "@/components/dialogs/logout-dialog"

export default function ConfiguracaoPage() {
  const router = useRouter()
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

  const [bankingSettings, setBankingSettings] = useState({
    integracaoAtiva: false,
    nomeBanco: "",
    chaveAPI: "",
    ultimaSincronizacao: null as Date | null,
    categorizacaoAtiva: false,
  })

  const [regrasCategorizacao, setRegrasCategorizacao] = useState([
    { id: 1, palavraChave: "supermercado", categoria: "Alimentação" },
    { id: 2, palavraChave: "posto", categoria: "Combustível" },
  ])

  const [novaRegra, setNovaRegra] = useState({ palavraChave: "", categoria: "" })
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

  const handleBankingToggle = (key: string) => {
    setBankingSettings((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }))
  }

  const handleBankingChange = (key: string, value: string) => {
    setBankingSettings((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleTestarConexao = () => {
    // Simular teste de conexão
    setBankingSettings((prev) => ({
      ...prev,
      ultimaSincronizacao: new Date(),
    }))
    alert("Conexão testada com sucesso!")
  }

  const adicionarRegra = () => {
    if (novaRegra.palavraChave && novaRegra.categoria) {
      setRegrasCategorizacao((prev) => [...prev, { id: Date.now(), ...novaRegra }])
      setNovaRegra({ palavraChave: "", categoria: "" })
    }
  }

  const removerRegra = (id: number) => {
    setRegrasCategorizacao((prev) => prev.filter((regra) => regra.id !== id))
  }

  const handleSave = () => {
    // Aqui você implementaria a lógica para salvar as configurações
    console.log("Configurações salvas:", settings, bankingSettings, regrasCategorizacao)
    // Exemplo de feedback ao usuário
    alert("Configurações salvas com sucesso!")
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

            <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                    <Banknote className="w-4 h-4 text-white" />
                  </div>
                  Integração Bancária
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Toggle de Integração */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-green-50 hover:to-white hover:border-green-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Banknote className="w-5 h-5 text-green-600" />
                      <Label className="text-base font-semibold text-gray-800">Integração Automática</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Sincronize automaticamente as movimentações bancárias com o sistema para maior precisão e
                      praticidade.
                    </p>
                  </div>
                  <Switch
                    checked={bankingSettings.integracaoAtiva}
                    onCheckedChange={() => handleBankingToggle("integracaoAtiva")}
                    className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                  />
                </div>

                {/* Campos de Configuração - Mostrar apenas quando ativo */}
                {bankingSettings.integracaoAtiva ? (
                  <div className="space-y-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-white border border-green-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Nome do Banco:</Label>
                        <Input
                          placeholder="Ex: Banco do Brasil"
                          value={bankingSettings.nomeBanco}
                          onChange={(e) => handleBankingChange("nomeBanco", e.target.value)}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Chave API:</Label>
                        <Input
                          type="password"
                          placeholder="Sua chave de API"
                          value={bankingSettings.chaveAPI}
                          onChange={(e) => handleBankingChange("chaveAPI", e.target.value)}
                          className="w-full"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      <Button onClick={handleTestarConexao} className="bg-green-600 hover:bg-green-700 text-white">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Testar Conexão
                      </Button>

                      {bankingSettings.ultimaSincronizacao && (
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          Última sincronização: {bankingSettings.ultimaSincronizacao.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white border border-gray-200">
                    <div className="flex items-center gap-2 text-gray-600">
                      <AlertCircle className="w-5 h-5" />
                      <p className="text-sm">
                        Modo manual ativo. As movimentações bancárias devem ser inseridas manualmente no sistema.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg border border-[#D1D5DB] bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
                    <Settings className="w-4 h-4 text-white" />
                  </div>
                  Categorização Automática
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Toggle de Categorização */}
                <div className="flex items-start justify-between p-4 rounded-xl bg-white border border-[#D1D5DB] hover:bg-gradient-to-r hover:from-teal-50 hover:to-white hover:border-teal-100 transition-colors duration-200 hover:shadow-md">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Settings className="w-5 h-5 text-teal-600" />
                      <Label className="text-base font-semibold text-gray-800">Categorização Inteligente</Label>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Categorize automaticamente as transações com base em palavras-chave personalizáveis.
                    </p>
                  </div>
                  <Switch
                    checked={bankingSettings.categorizacaoAtiva}
                    onCheckedChange={() => handleBankingToggle("categorizacaoAtiva")}
                    className="ml-4 data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-red-500"
                  />
                </div>

                {/* Regras de Categorização */}
                {bankingSettings.categorizacaoAtiva && (
                  <div className="space-y-4 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-white border border-teal-200">
                    <h4 className="font-semibold text-gray-800">Regras de Categorização:</h4>

                    {/* Lista de Regras Existentes */}
                    <div className="space-y-2">
                      {regrasCategorizacao.map((regra) => (
                        <div
                          key={regra.id}
                          className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                        >
                          <div className="flex-1">
                            <span className="text-sm">
                              <strong>{regra.palavraChave}</strong> → {regra.categoria}
                            </span>
                          </div>
                          <Button
                            onClick={() => removerRegra(regra.id)}
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    {/* Adicionar Nova Regra */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600">Palavra-chave:</Label>
                        <Input
                          placeholder="Ex: supermercado"
                          value={novaRegra.palavraChave}
                          onChange={(e) => setNovaRegra((prev) => ({ ...prev, palavraChave: e.target.value }))}
                          className="text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600">Categoria:</Label>
                        <Input
                          placeholder="Ex: Alimentação"
                          value={novaRegra.categoria}
                          onChange={(e) => setNovaRegra((prev) => ({ ...prev, categoria: e.target.value }))}
                          className="text-sm"
                        />
                      </div>
                      <Button
                        onClick={adicionarRegra}
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                        disabled={!novaRegra.palavraChave || !novaRegra.categoria}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Adicionar
                      </Button>
                    </div>
                  </div>
                )}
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
