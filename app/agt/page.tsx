"use client"

import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, HelpCircle, ExternalLink, Search, Shield, Users, Award } from "lucide-react"
import Link from "next/link"
import { ProtectedRoute } from "@/components/auth-guard"

export default function AGTPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="AGT" />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          {/* Main Content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
            <div className="space-y-6">
              {/* Header Principal */}
              <Card className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8 text-center">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                    Gestão Fiscal Simplificada para o seu Negócio
                  </h1>
                </CardContent>
              </Card>

              {/* Grid de Serviços */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Serviços Fiscais */}
                <Link href="/servicos-fiscais">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <FileText className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Serviços Fiscais</h3>
                      <p className="text-sm opacity-90">Gerais</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Serviços Aduaneiros */}
                <Link href="/servicos-aduaneiros">
                  {" "}
                  {/* Updated href here */}
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <HelpCircle className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Serviços Aduaneiros</h3>
                      <p className="text-sm opacity-90">Importação/Exportação</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Serviços Electrónicos */}
                <Link href="/servicos-electronicos">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <ExternalLink className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Serviços Electrónicos</h3>
                      <p className="text-sm opacity-90">Online</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Contribuinte Singular */}
                <Link href="/contribuinte-singular">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Search className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Contribuinte Singular</h3>
                      <p className="text-sm opacity-90">Pessoa Física</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Contribuinte Colectivo */}
                <Link href="/contribuinte-colectivo">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Users className="w-6 h-6" /> {/* Using Users icon for collective */}
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Contribuinte Colectivo</h3>
                      <p className="text-sm opacity-90">Pessoa Jurídica</p>
                    </CardContent>
                  </Card>
                </Link>

                {/* Tributação Especial */}
                <Link href="/tributacao-especial">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                    <CardContent className="p-6 text-center text-white">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          <Award className="w-6 h-6" /> {/* Using Award icon for special taxation */}
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Tributação Especial</h3>
                      <p className="text-sm opacity-90">Regimes Específicos</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Seção de Segurança e Conformidade */}
              <Card className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="text-white">
                      <h3 className="text-lg sm:text-xl font-bold mb-2">Segurança e Conformidade</h3>
                      <p className="text-sm sm:text-base opacity-90 leading-relaxed">
                        Todos os dados são tratados com segurança, incentivando a conformidade fiscal para fortalecer o
                        crescimento dos empreendedores angolanos.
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
