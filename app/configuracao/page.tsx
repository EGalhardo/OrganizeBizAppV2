import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronRight, Copy } from "lucide-react"
import Link from "next/link"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"

export default function ConfiguracaoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center gap-3 sm:gap-4 sticky top-0 z-50">
        <Link href="/" className="lg:hidden">
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </Link>
        <h1 className="text-lg sm:text-xl lg:text-2xl font-semibold">Configuração</h1>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-xs sm:text-sm">👤</span>
          </div>
          <span className="text-xs sm:text-sm text-gray-500 hidden sm:block">Offline</span>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Account & Profile */}
            <Card>
              <CardContent className="p-0">
                <div className="p-4 sm:p-6 border-b">
                  <h3 className="font-medium text-sm sm:text-base lg:text-lg">Conta & Perfil</h3>
                </div>
                <div className="space-y-0">
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Informações Pessoais</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Nome, Email e Senha</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Assinatura</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Status do plano, Renovar, Cancelar</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Planos e Preços</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Consulta o plano actual</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Afiliado</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Acesso ao Painel de Afiliados</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Business */}
            <Card>
              <CardContent className="p-0">
                <div className="p-4 sm:p-6 border-b">
                  <h3 className="font-medium text-sm sm:text-base lg:text-lg">Meu Negócio</h3>
                </div>
                <div className="space-y-0">
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Orçamentos</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Gestão de Orçamentos</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Clientes</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Gestão de Clientes</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Fornecedores</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Gestão de Fornecedores</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Previsão IA</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Análise por IA</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Team Management */}
            <Card>
              <CardContent className="p-0">
                <div className="p-4 sm:p-6 border-b">
                  <h3 className="font-medium text-sm sm:text-base lg:text-lg">Gestão de Equipe</h3>
                </div>
                <div className="space-y-0">
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Agendar Tarefa</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Criar tarefas para trabalhadores</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Tarefas Agendadas</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Ver tarefas e status</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Permissões de Usuários</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Gerenciar permissões por módulo</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Notifications & Support */}
            <Card>
              <CardContent className="p-0">
                <div className="p-4 sm:p-6 border-b">
                  <h3 className="font-medium text-sm sm:text-base lg:text-lg">Notificações & Suporte</h3>
                </div>
                <div className="space-y-0">
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Alerta</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Configurar Alerta & Lembretes</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Assistência IA</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Obter Assistência IA</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Perguntas Frequentes (FAQ)</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Respostas para Perguntas Comuns</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Termos e Políticas</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Termos de Uso e Políticas</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 hover:scale-105 transition-all duration-300 rounded-lg">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Informações da AGT</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">
                        Visualiza e actualiza o NIF e a categoria do teu negócio.
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contacts */}
          <Card className="mt-6 lg:mt-8">
            <CardContent className="p-4 sm:p-6">
              <h3 className="font-medium mb-4 lg:mb-6 text-sm sm:text-base lg:text-lg">Contactos</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                <div className="p-4 sm:p-6 bg-gray-50 rounded-lg hover:bg-gray-100 hover:scale-105 transition-all duration-300">
                  <p className="font-medium text-sm sm:text-base mb-2">Email</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm sm:text-base text-gray-600">support@gmail.com</span>
                    <Button size="sm" variant="ghost">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="p-4 sm:p-6 bg-gray-50 rounded-lg hover:bg-gray-100 hover:scale-105 transition-all duration-300">
                  <p className="font-medium text-sm sm:text-base mb-2">WhatsApp</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm sm:text-base text-gray-600">+244 951006421</span>
                    <Button size="sm" variant="ghost">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="md:col-span-2 lg:col-span-1">
                  <button className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 rounded-lg transition-colors bg-gray-50">
                    <div>
                      <p className="font-medium text-left text-sm sm:text-base">Website</p>
                      <p className="text-xs sm:text-sm text-gray-500 text-left">Web & Mobile</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logout */}
          <div className="mt-6 lg:mt-8 max-w-md">
            <Button className="w-full bg-blue-600 hover:bg-blue-700 hover:scale-105 h-10 sm:h-12 text-sm sm:text-base transition-all duration-300">
              🚪 Logout
            </Button>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />
      </div>
    </div>
  )
}
