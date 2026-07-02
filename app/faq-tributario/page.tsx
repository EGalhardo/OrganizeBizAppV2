"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  User,
  Search,
  HelpCircle,
  FileText,
  Calculator,
  Building,
  Users,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { ProtectedRoute } from "@/components/auth-guard"

interface FAQItem {
  id: string
  question: string
  answer: string
  category: string
}

const faqData: FAQItem[] = [
  {
    id: "1",
    question: "Quais são as taxas atuais do IVA em Angola?",
    answer:
      "Em Angola, as taxas de IVA são: Taxa geral de 14% aplicável à maioria dos bens e serviços; Taxa reduzida de 7% para bens de primeira necessidade como produtos alimentares básicos, medicamentos e livros; Taxa zero (0%) para exportações e alguns serviços específicos. É importante verificar regularmente as atualizações da AGT, pois as taxas podem sofrer alterações conforme a legislação fiscal vigente.",
    category: "IVA",
  },
  {
    id: "2",
    question: "Quando devo apresentar a declaração do Imposto Industrial?",
    answer:
      "A declaração do Imposto Industrial deve ser apresentada até o dia 31 de março do ano seguinte ao exercício fiscal. Para empresas com exercício coincidente com o ano civil, a declaração referente ao ano de 2023 deve ser entregue até 31 de março de 2024. É obrigatório apresentar a declaração mesmo que não tenha havido lucro tributável no período. O atraso na entrega pode resultar em multas e juros de mora.",
    category: "Imposto Industrial",
  },
  {
    id: "3",
    question: "Como posso emitir faturas eletrônicas em conformidade com a AGT?",
    answer:
      "Para emitir faturas eletrônicas em conformidade com a AGT: 1) Obtenha certificação digital junto à AGT; 2) Use software certificado pela AGT para faturação; 3) Assine digitalmente todas as faturas; 4) Envie as faturas ao Sistema Integrado de Gestão Tributária (SIGT); 5) Mantenha backup seguro de todas as faturas emitidas. O sistema deve garantir a integridade, autenticidade e não repúdio dos documentos fiscais eletrônicos.",
    category: "Faturação Eletrônica",
  },
  {
    id: "4",
    question: "Quais são as obrigações fiscais para empresas estrangeiras em Angola?",
    answer:
      "Empresas estrangeiras em Angola têm as seguintes obrigações: 1) Registo na AGT como contribuinte; 2) Pagamento de Imposto Industrial sobre lucros obtidos em Angola; 3) Retenção na fonte sobre pagamentos a não residentes; 4) Cumprimento das obrigações de IVA se aplicável; 5) Apresentação de declarações fiscais nos prazos estabelecidos; 6) Manutenção de contabilidade organizada em português; 7) Nomeação de representante fiscal se necessário.",
    category: "Empresas Estrangeiras",
  },
  {
    id: "5",
    question: "Como funciona o regime simplificado para pequenos contribuintes?",
    answer:
      "O regime simplificado destina-se a pequenos contribuintes com volume de negócios até 15 milhões de Kwanzas anuais. Características: 1) Taxa única de 2% sobre o volume de negócios; 2) Dispensa de contabilidade organizada; 3) Declaração anual simplificada; 4) Isenção de IVA; 5) Pagamento trimestral do imposto; 6) Possibilidade de opção pelo regime geral a qualquer momento. Este regime facilita o cumprimento das obrigações fiscais para micro e pequenas empresas.",
    category: "Regime Simplificado",
  },
]

const categories = [
  { name: "IVA", icon: <Calculator className="h-4 w-4" />, color: "text-blue-600" },
  { name: "Imposto Industrial", icon: <Building className="h-4 w-4" />, color: "text-green-600" },
  { name: "Faturação Eletrônica", icon: <FileText className="h-4 w-4" />, color: "text-purple-600" },
  { name: "Empresas Estrangeiras", icon: <Users className="h-4 w-4" />, color: "text-orange-600" },
  { name: "Regime Simplificado", icon: <HelpCircle className="h-4 w-4" />, color: "text-red-600" },
]

export default function FAQTributario() {
  const router = useRouter()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const handleBackClick = () => {
    router.push("/agt")
  }

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const filteredFAQs = faqData.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || faq.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Custom Header */}
        <header className="backdrop-blur-md bg-white/95 shadow-sm border-b border-gray-200/60 sticky top-0 z-50 bg-gradient-to-r from-white via-blue-50/30 to-white">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={handleBackClick}
              className="p-2.5 hover:bg-blue-50 hover:scale-105 rounded-xl transition-all duration-200 shadow-sm border border-gray-200/50 hover:border-blue-200 hover:shadow-md group"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 group-hover:text-blue-600 transition-colors duration-200" />
            </button>

            <h1 className="text-blue-600 text-lg font-semibold absolute left-1/2 transform -translate-x-1/2 hover:text-blue-700 transition-colors duration-200 cursor-default">
              FAQ Tributário
            </h1>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          {/* Main content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg-pb-6 max-w-4xl mx-auto">
            {/* Search Bar */}
            <div className="mb-6">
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

            {/* FAQ Header */}
            <div className="mb-8">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-center shadow-lg">
                <h2 className="text-2xl font-bold text-white mb-2">Perguntas Frequentes (FAQ)</h2>
                <p className="text-blue-100">
                  Encontre respostas para as principais dúvidas sobre tributação em Angola
                </p>
              </div>
            </div>

            {/* FAQ Items */}
            <div className="space-y-4">
              {filteredFAQs.length > 0 ? (
                filteredFAQs.map((faq) => (
                  <Card
                    key={faq.id}
                    className="border border-gray-200 hover:border-blue-300 transition-all duration-200 hover:shadow-md rounded-xl overflow-hidden"
                  >
                    <CardContent className="p-0">
                      <button
                        onClick={() => toggleExpanded(faq.id)}
                        className="w-full p-6 text-left bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-between"
                      >
                        <span className="text-white font-medium pr-4 text-lg leading-relaxed">{faq.question}</span>
                        <div className="flex-shrink-0">
                          {expandedItems.includes(faq.id) ? (
                            <ChevronUp className="h-5 w-5 text-white" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-white" />
                          )}
                        </div>
                      </button>

                      {expandedItems.includes(faq.id) && (
                        <div className="px-6 py-6 bg-white border-t border-blue-100">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                              {categories.find((cat) => cat.name === faq.category)?.icon}
                            </div>
                            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                              {faq.category}
                            </span>
                          </div>
                          <p className="text-gray-700 leading-relaxed text-base">{faq.answer}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Nenhuma pergunta encontrada</h3>
                  <p className="text-gray-600">
                    Tente usar termos diferentes na sua busca ou selecione outra categoria
                  </p>
                </div>
              )}
            </div>

            {/* Help Section */}
            <div className="mt-12 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Não encontrou sua resposta?</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Entre em contato com nossa equipe especializada em tributação angolana
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200">
                    Contatar Especialista
                  </Button>
                  <Button
                    variant="outline"
                    className="border-blue-200 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl font-medium bg-transparent"
                    onClick={() => router.push("/agt")}
                  >
                    Voltar ao AGT
                  </Button>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-blue-600 mb-1">{faqData.length}</div>
                <div className="text-sm text-gray-600">Perguntas</div>
              </div>
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-green-600 mb-1">{categories.length}</div>
                <div className="text-sm text-gray-600">Categorias</div>
              </div>
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-purple-600 mb-1">24/7</div>
                <div className="text-sm text-gray-600">Disponível</div>
              </div>
              <div className="text-center p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-2xl font-bold text-orange-600 mb-1">100%</div>
                <div className="text-sm text-gray-600">Atualizado</div>
              </div>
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
