"use client"

import type React from "react"

import { useState } from "react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Search, ChevronDown, ChevronUp, Bot, HelpCircle, DollarSign, FolderOpen, HeadphonesIcon } from "lucide-react"
import Link from "next/link"
import { ProtectedRoute } from "@/components/auth-guard"

interface FAQ {
  id: string
  question: string
  answer: string
}

interface FAQSection {
  title: string
  icon: React.ReactNode
  faqs: FAQ[]
}

const faqData: FAQSection[] = [
  {
    title: "Perguntas Gerais",
    icon: <HelpCircle className="h-5 w-5 text-blue-600" />,
    faqs: [
      {
        id: "1",
        question: "Como começar a usar o aplicativo?",
        answer:
          "Para começar a usar o OrganizeBiz, primeiro faça seu cadastro na tela de registro. Após confirmar seu email, você será direcionado para o onboarding onde poderá configurar sua empresa e começar a usar todas as funcionalidades do sistema.",
      },
      {
        id: "2",
        question: "O aplicativo é gratuito?",
        answer:
          "O OrganizeBiz oferece um plano gratuito com funcionalidades básicas. Para recursos avançados como relatórios detalhados, gestão de equipe e integrações, oferecemos planos pagos com diferentes níveis de funcionalidades.",
      },
      {
        id: "3",
        question: "Posso acessar em múltiplos dispositivos?",
        answer:
          "Sim! O OrganizeBiz é totalmente responsivo e pode ser acessado em computadores, tablets e smartphones. Seus dados são sincronizados automaticamente entre todos os dispositivos.",
      },
    ],
  },
  {
    title: "Gestão Financeira",
    icon: <DollarSign className="h-5 w-5 text-green-600" />,
    faqs: [
      {
        id: "4",
        question: "Como importar meus dados financeiros?",
        answer:
          "Você pode importar dados financeiros através da seção 'Caixa' no menu principal. Suportamos importação de arquivos CSV, Excel e também integração com principais bancos e sistemas de pagamento.",
      },
      {
        id: "5",
        question: "Como gerar relatórios financeiros?",
        answer:
          "Acesse a seção 'Relatórios' no menu lateral. Lá você encontrará diversos tipos de relatórios financeiros como fluxo de caixa, demonstrativo de resultados, e análises personalizadas com filtros por período.",
      },
    ],
  },
  {
    title: "Gestão de Projetos",
    icon: <FolderOpen className="h-5 w-5 text-purple-600" />,
    faqs: [
      {
        id: "6",
        question: "Como criar um novo projeto?",
        answer:
          "Para criar um novo projeto, acesse a seção 'Orçamentos' no menu e clique em 'Novo Orçamento'. Preencha as informações do cliente, adicione os itens e serviços, e o sistema gerará automaticamente o orçamento profissional.",
      },
      {
        id: "7",
        question: "Como convidar membros para minha equipe?",
        answer:
          "Na seção 'Trabalhadores', clique em 'Adicionar Trabalhador'. Preencha os dados do colaborador e defina as permissões de acesso. O sistema enviará um convite por email para que ele possa acessar o sistema.",
      },
    ],
  },
  {
    title: "Suporte",
    icon: <HeadphonesIcon className="h-5 w-5 text-orange-600" />,
    faqs: [
      {
        id: "8",
        question: "Como entrar em contato com o suporte?",
        answer:
          "Você pode entrar em contato conosco através do email support@gmail.com, WhatsApp +244 951 006 421, ou usar nossa Assistência IA disponível 24/7 no menu lateral.",
      },
      {
        id: "9",
        question: "Onde encontro tutoriais sobre o aplicativo?",
        answer:
          "Temos uma seção completa de tutoriais em vídeo acessível através do menu 'Ajuda & Suporte'. Também oferecemos documentação detalhada e guias passo-a-passo para cada funcionalidade.",
      },
    ],
  },
]

export default function PerguntasFrequentes() {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const filteredSections = faqData
    .map((section) => ({
      ...section,
      faqs: section.faqs.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter((section) => section.faqs.length > 0)

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Perguntas Frequentes" />

        <div className="flex">
          {/* Sidebar for desktop */}
          <div className="hidden lg:block">
            <Sidebar />
          </div>

          {/* Main content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            {/* Search Bar */}
            <div className="mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Buscar perguntas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-12 text-base border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl shadow-sm"
                />
              </div>
            </div>

            {/* FAQ Sections */}
            <div className="space-y-8">
              {filteredSections.length > 0 ? (
                filteredSections.map((section, sectionIndex) => (
                  <div key={sectionIndex} className="space-y-4">
                    {/* Section Header */}
                    <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                      {section.icon}
                      <h2 className="text-xl font-bold text-gray-800">{section.title}</h2>
                    </div>

                    {/* FAQ Items */}
                    <div className="space-y-3">
                      {section.faqs.map((faq) => (
                        <Card
                          key={faq.id}
                          className="bg-white border border-gray-200 hover:border-blue-300 transition-all duration-200 hover:shadow-md rounded-xl overflow-hidden"
                        >
                          <CardContent className="p-0">
                            <button
                              onClick={() => toggleExpanded(faq.id)}
                              className="w-full p-4 text-left hover:bg-gray-50 transition-colors duration-200 flex items-center justify-between bg-white"
                            >
                              <span className="text-gray-800 font-medium pr-4">{faq.question}</span>
                              <div className="flex-shrink-0">
                                {expandedItems.includes(faq.id) ? (
                                  <ChevronUp className="h-5 w-5 text-gray-500" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 text-gray-500" />
                                )}
                              </div>
                            </button>

                            {expandedItems.includes(faq.id) && (
                              <div className="px-4 pb-4 border-t border-gray-100 bg-white">
                                <p className="text-gray-600 leading-relaxed pt-3">{faq.answer}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Nenhuma pergunta encontrada</h3>
                  <p className="text-gray-600">Tente usar termos diferentes na sua busca</p>
                </div>
              )}
            </div>

            {/* Help Section */}
            <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="h-6 w-6 text-blue-700" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Não encontrou o que procurava?</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Entre em contato com nossa equipe de suporte para obter ajuda personalizada
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link href="/assistencia-ia">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2">
                      <Bot className="h-4 w-4" />
                      Assistência IA
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-100 px-6 py-3 rounded-xl font-medium bg-transparent"
                  >
                    Contatar Suporte
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-[#2563eb] rounded-xl border border-blue-200 shadow-sm">
                <div className="text-2xl font-bold text-white mb-1">24/7</div>
                <div className="text-sm text-white">Suporte</div>
              </div>
              <div className="text-center p-4 bg-[#16a34a] rounded-xl border border-green-200 shadow-sm">
                <div className="text-2xl font-bold text-white mb-1">
                  {faqData.reduce((acc, section) => acc + section.faqs.length, 0)}
                </div>
                <div className="text-sm text-white">Perguntas</div>
              </div>
              <div className="text-center p-4 bg-[#9333ea] rounded-xl border border-purple-200 shadow-sm">
                <div className="text-2xl font-bold text-white mb-1">100%</div>
                <div className="text-sm text-white">Gratuito</div>
              </div>
              <div className="text-center p-4 bg-[#f97316] rounded-xl border border-orange-200 shadow-sm">
                <div className="text-2xl font-bold text-white mb-1">5min</div>
                <div className="text-sm text-white">Resposta</div>
              </div>
            </div>
          </main>
        </div>

        {/* Bottom Navigation for mobile */}
        <div className="lg:hidden">
          <BottomNav />
        </div>
      </div>
    </ProtectedRoute>
  )
}
