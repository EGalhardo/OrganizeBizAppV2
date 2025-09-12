"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, User, Printer, Download } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth-guard"

export default function ConsultaSituacaoPage() {
  const router = useRouter()
  const [nif, setNif] = useState("")
  const [tipoConsulta, setTipoConsulta] = useState("")
  const [showResults, setShowResults] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleConsultar = async () => {
    if (!nif || !tipoConsulta) return

    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setShowResults(true)
      setIsLoading(false)
    }, 1500)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    // Simulate PDF download
    console.log("Downloading PDF...")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Custom Header */}
        <header className="sticky top-0 z-50 bg-gradient-to-r from-white via-blue-50/30 to-white backdrop-blur-md bg-white/95 shadow-sm border-b border-gray-200/60">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            {/* Back Button */}
            <button
              onClick={() => router.push("/agt")}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white/80 hover:bg-white border border-gray-200/60 hover:border-blue-200 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 group"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors duration-200" />
            </button>

            {/* Title */}
            <h1 className="absolute left-1/2 transform -translate-x-1/2 text-lg sm:text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors duration-200 cursor-default">
              Consulta de Situação
            </h1>

            {/* User Avatar */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center hover:scale-105 hover:shadow-lg transition-all duration-200 cursor-pointer">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="" />
          </div>

          {/* Main Content */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-6 max-w-2xl mx-auto">
            <div className="space-y-6">
              {/* Form Card */}
              <Card className="shadow-lg border-0 bg-white">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-gray-900">Dados do Contribuinte</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* NIF Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Número de Identificação Fiscal (NIF)</label>
                    <Input
                      placeholder="Insira o NIF"
                      value={nif}
                      onChange={(e) => setNif(e.target.value)}
                      className="h-12 text-base"
                    />
                  </div>

                  {/* Tipo de Consulta Select */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Tipo de Consulta</label>
                    <Select value={tipoConsulta} onValueChange={setTipoConsulta}>
                      <SelectTrigger className="h-12 text-base">
                        <SelectValue placeholder="Selecione o tipo de consulta" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="situacao-fiscal">Situação Fiscal</SelectItem>
                        <SelectItem value="dados-gerais">Dados Gerais</SelectItem>
                        <SelectItem value="historico-pagamentos">Histórico de Pagamentos</SelectItem>
                        <SelectItem value="dividas-pendentes">Dívidas Pendentes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Consultar Button */}
                  <Button
                    onClick={handleConsultar}
                    disabled={!nif || !tipoConsulta || isLoading}
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium text-base shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    {isLoading ? "Consultando..." : "Consultar"}
                  </Button>
                </CardContent>
              </Card>

              {/* Results Card */}
              {showResults && (
                <Card className="shadow-lg border-0 bg-white animate-in slide-in-from-bottom-4 duration-500">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold text-gray-900">Resultados da Consulta</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Results Grid */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-600">Nome do Contribuinte</span>
                        <span className="text-sm font-semibold text-gray-900">Empresa A, Lda.</span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-600">NIF</span>
                        <span className="text-sm font-semibold text-gray-900">5417623091</span>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-600">Situação Fiscal</span>
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 font-medium">Regular</Badge>
                      </div>

                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm font-medium text-gray-600">Data da Consulta</span>
                        <span className="text-sm font-semibold text-gray-900">15/06/2023</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                      <Button
                        onClick={handlePrint}
                        variant="outline"
                        className="flex-1 h-11 border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 font-medium bg-transparent"
                      >
                        <Printer className="w-4 h-4 mr-2" />
                        Imprimir
                      </Button>

                      <Button
                        onClick={handleDownloadPDF}
                        className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Baixar PDF
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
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
