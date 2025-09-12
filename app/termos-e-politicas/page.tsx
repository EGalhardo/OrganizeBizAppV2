"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import {
  CheckCircle,
  FileText,
  Shield,
  Users,
  Database,
  Bell,
  CreditCard,
  Globe,
  Lock,
  AlertTriangle,
  Scale,
  Phone,
} from "lucide-react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function TermosEPoliticasPage() {
  const [accepted, setAccepted] = useState(false)

  const handleAccept = () => {
    setAccepted(true)
    // Aqui você pode adicionar lógica para salvar a aceitação dos termos
    console.log("Termos aceitos pelo usuário")
  }

  const clausulas = [
    {
      id: 1,
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      titulo: "Aceitação dos Termos",
      conteudo:
        "Ao utilizar nosso aplicativo de gestão empresarial, você concorda em cumprir e estar vinculado a estes Termos de Uso e Política de Privacidade. Se você não concordar com qualquer parte destes termos, não deve usar nosso serviço.",
    },
    {
      id: 2,
      icon: <Users className="h-5 w-5 text-green-600" />,
      titulo: "Elegibilidade e Cadastro",
      conteudo:
        "Para usar nosso serviço, você deve ter pelo menos 18 anos de idade e fornecer informações precisas e completas durante o processo de cadastro. Você é responsável por manter a confidencialidade de sua conta e senha.",
    },
    {
      id: 3,
      icon: <Shield className="h-5 w-5 text-purple-600" />,
      titulo: "Uso Permitido",
      conteudo:
        "Você pode usar nosso aplicativo apenas para fins comerciais legítimos relacionados à gestão de sua empresa. É proibido usar o serviço para atividades ilegais, fraudulentas ou que violem direitos de terceiros.",
    },
    {
      id: 4,
      icon: <Database className="h-5 w-5 text-orange-600" />,
      titulo: "Proteção de Dados",
      conteudo:
        "Coletamos e processamos seus dados pessoais e empresariais de acordo com nossa Política de Privacidade. Implementamos medidas de segurança adequadas para proteger suas informações contra acesso não autorizado, alteração ou destruição.",
    },
    {
      id: 5,
      icon: <Lock className="h-5 w-5 text-red-600" />,
      titulo: "Segurança e Confidencialidade",
      conteudo:
        "Você é responsável por manter a segurança de sua conta e não compartilhar suas credenciais com terceiros. Notifique-nos imediatamente sobre qualquer uso não autorizado de sua conta ou violação de segurança.",
    },
    {
      id: 6,
      icon: <CreditCard className="h-5 w-5 text-indigo-600" />,
      titulo: "Pagamentos e Assinaturas",
      conteudo:
        "Os pagamentos são processados de forma segura através de nossos parceiros de pagamento. As assinaturas são renovadas automaticamente, e você pode cancelar a qualquer momento através das configurações da conta.",
    },
    {
      id: 7,
      icon: <Globe className="h-5 w-5 text-teal-600" />,
      titulo: "Propriedade Intelectual",
      conteudo:
        "Todo o conteúdo, design, funcionalidades e tecnologia do aplicativo são de nossa propriedade ou licenciados para nós. Você não pode copiar, modificar, distribuir ou criar obras derivadas sem nossa autorização expressa.",
    },
    {
      id: 8,
      icon: <Bell className="h-5 w-5 text-yellow-600" />,
      titulo: "Notificações e Comunicações",
      conteudo:
        "Podemos enviar notificações relacionadas ao serviço, atualizações importantes e comunicações de marketing (que podem ser canceladas). Você concorda em receber essas comunicações através dos canais fornecidos.",
    },
    {
      id: 9,
      icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
      titulo: "Limitação de Responsabilidade",
      conteudo:
        "Nosso serviço é fornecido 'como está' e não garantimos que será ininterrupto ou livre de erros. Nossa responsabilidade é limitada ao valor pago pelo serviço nos últimos 12 meses.",
    },
    {
      id: 10,
      icon: <Scale className="h-5 w-5 text-cyan-600" />,
      titulo: "Resolução de Disputas",
      conteudo:
        "Qualquer disputa será resolvida através de mediação ou arbitragem, conforme aplicável pela legislação brasileira. O foro competente é o da comarca de nossa sede empresarial.",
    },
    {
      id: 11,
      icon: <Phone className="h-5 w-5 text-pink-600" />,
      titulo: "Suporte e Atendimento",
      conteudo:
        "Oferecemos suporte técnico durante o horário comercial. Para questões urgentes, disponibilizamos canais de atendimento prioritário para assinantes premium. Tempo de resposta varia conforme o plano contratado.",
    },
    {
      id: 12,
      icon: <FileText className="h-5 w-5 text-slate-600" />,
      titulo: "Alterações nos Termos",
      conteudo:
        "Reservamo-nos o direito de modificar estes termos a qualquer momento. As alterações entrarão em vigor imediatamente após a publicação. O uso continuado do serviço após as alterações constitui aceitação dos novos termos.",
    },
  ]

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="Termos e Políticas" />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Termos de Uso e Política de Privacidade</h1>
              <p className="text-gray-600">Última atualização: Janeiro de 2025</p>
            </div>

            <Card className="mb-6 bg-white hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="bg-[#2563eb]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Shield className="h-6 w-6 text-white" />
                  Informações Importantes
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-black leading-relaxed">
                  Estes termos regem o uso do nosso aplicativo de gestão empresarial. Leia atentamente cada cláusula
                  antes de aceitar. Ao utilizar nossos serviços, você concorda com todas as condições estabelecidas
                  abaixo.
                </p>
              </CardContent>
            </Card>

            <ScrollArea className="h-[600px] mb-6">
              <div className="space-y-4">
                {clausulas.map((clausula, index) => (
                  <Card key={clausula.id} className="bg-white transition-all duration-200 hover:shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-3 text-lg">
                        {clausula.icon}
                        <span className="text-gray-800">
                          {index + 1}. {clausula.titulo}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 leading-relaxed">{clausula.conteudo}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            <Separator className="my-6" />

            <div className="bg-[#2563eb] rounded-lg p-6 mb-6 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="h-5 w-5 text-white mt-0.5" />
                <div>
                  <h3 className="font-semibold text-white mb-2">Declaração de Consentimento</h3>
                  <p className="text-gray-100 text-sm leading-relaxed">
                    Ao clicar em "Aceitar", você confirma que leu, compreendeu e concorda em cumprir todos os termos e
                    condições estabelecidos neste documento. Este consentimento é necessário para continuar utilizando
                    nossos serviços.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleAccept}
                disabled={accepted}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-semibold w-full transition-all duration-200"
                size="lg"
              >
                {accepted ? (
                  <>
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Termos Aceitos
                  </>
                ) : (
                  "Aceitar Termos"
                )}
              </Button>

              {accepted && (
                <div className="flex items-center gap-2 text-green-600 font-medium">
                  <CheckCircle className="h-5 w-5" />
                  <span>Você aceitou os termos em {new Date().toLocaleDateString("pt-BR")}</span>
                </div>
              )}
            </div>

            <div className="mt-8 text-center text-sm text-gray-500">
              <p>Para dúvidas sobre estes termos, entre em contato conosco através do suporte técnico.</p>
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
