"use client"

import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Award, Lightbulb, DollarSign, HelpCircle, FileText, Flag, Shield } from "lucide-react"
import Link from "next/link"
import { ProtectedRoute } from "@/components/auth-guard"

export default function INAPEMPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="INAPEM" />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          {/* Main Content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            <div className="space-y-6">
              {/* Header Principal */}
              <Card className="bg-gradient-to-r from-inapemOrange-600 to-inapemOrange-700 border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8 text-center">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                    Apoio e Desenvolvimento para Micro, Pequenas e Médias Empresas
                  </h1>
                </CardContent>
              </Card>

              {/* Grid de Serviços */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Certificação */}
                <Link href="https://www.inapem.gov.ao/servicos/certificacao" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Award className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">Certificação</h3>
                      <p className="text-sm opacity-90">Qualidade e Reconhecimento</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Fomento, Promoção e Capacitação Empresarial */}
                <Link href="https://www.inapem.gov.ao/servicos/fomento" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Lightbulb className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">
                        Fomento, Promoção e Capacitação Empresarial
                      </h3>
                      <p className="text-sm opacity-90">Incentivo ao Crescimento e Desenvolvimento</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Acesso ao Financiamento */}
                <Link href="https://www.inapem.gov.ao/servicos/financiamento" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <DollarSign className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">Acesso ao Financiamento</h3>
                      <p className="text-sm opacity-90">Linhas de Crédito e Apoio Financeiro</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Consulta e Assistência */}
                <Link href="https://www.inapem.gov.ao/servicos/consultoria" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <HelpCircle className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">Consulta e Assistência</h3>
                      <p className="text-sm opacity-90">Apoio Especializado</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Formalização da Atividade Económica */}
                <Link href="https://www.inapem.gov.ao/servicos/economia" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <FileText className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">Formalização da Atividade Económica</h3>
                      <p className="text-sm opacity-90">Legalização e Registro</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Feito em Angola */}
                <Link href="https://www.inapem.gov.ao/servicos/feito-angola" target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-inapemOrange-500 to-inapemOrange-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-48">
                    <CardContent className="p-6 text-center text-white h-full flex flex-col justify-center">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Flag className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 leading-tight">Feito em Angola</h3>
                      <p className="text-sm opacity-90">Valorização da Produção Nacional</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Seção de Segurança e Conformidade */}
              <Card className="bg-gradient-to-r from-inapemOrange-600 to-inapemOrange-700 border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="text-white">
                      <h3 className="text-lg sm:text-xl font-bold mb-2">Promovendo o Crescimento Sustentável</h3>
                      <p className="text-sm sm:text-base opacity-90 leading-relaxed">
                        O INAPEM apoia o desenvolvimento e a sustentabilidade das micro, pequenas e médias empresas
                        angolanas, contribuindo para o crescimento económico do país.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
