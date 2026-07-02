"use client"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Book, Calculator, Download, Calendar, HelpCircle, ArrowLeft, User } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth-guard"

export default function GuiasEModelosPage() {
  const router = useRouter()

  const categories = [
    {
      icon: FileText,
      title: "Formulários",
      description: "Formulários oficiais da AGT",
      url: "https://www.agt.gov.ao/formularios", // Placeholder URL for AGT forms
    },
    {
      icon: Book,
      title: "Manuais",
      description: "Manuais e guias detalhados",
      url: "https://www.agt.gov.ao/manuais", // Placeholder URL for AGT manuals
    },
    {
      icon: Calculator,
      title: "Tributos",
      description: "Informações sobre tributos",
      url: "https://www.agt.gov.ao/tributos", // Placeholder URL for AGT taxes
    },
  ]

  const recentDocuments = [
    {
      title: "Modelo de Declaração IVA",
      date: "15/05/2023",
      type: "Formulário",
      downloadUrl: "https://www.agt.gov.ao/download/declaracao-iva.pdf", // Placeholder URL for IVA declaration
    },
    {
      title: "Guia de Imposto Industrial",
      date: "03/04/2023",
      type: "Guia",
      downloadUrl: "https://www.agt.gov.ao/download/guia-imposto-industrial.pdf", // Placeholder URL for Industrial Tax Guide
    },
    {
      title: "Formulário de Isenção Fiscal",
      date: "22/03/2023",
      type: "Formulário",
      downloadUrl: "https://www.agt.gov.ao/download/isencao-fiscal.pdf", // Placeholder URL for Tax Exemption Form
    },
    {
      title: "Manual do Contribuinte 2023",
      date: "10/02/2023",
      type: "Manual",
      downloadUrl: "https://www.agt.gov.ao/download/manual-contribuinte-2023.pdf", // Placeholder URL for Taxpayer Manual
    },
  ]

  const handleCategoryClick = (categoryTitle: string, url: string) => {
    toast.info(`Redirecionando para: ${categoryTitle}`)
    window.open(url, "_blank") // Open the URL in a new tab
  }

  const handleDownload = (documentTitle: string, downloadUrl: string) => {
    toast.success(`Baixando: ${documentTitle}`)
    window.open(downloadUrl, "_blank") // Open the download URL in a new tab
  }

  const handleBackClick = () => {
    router.push("/agt")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Custom Header with Back Button */}
        <header className="bg-gradient-to-r from-white via-blue-50/30 to-white border-b border-gray-200/60 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/95">
          {/* Left side - Back Arrow */}
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 hover:bg-blue-50 hover:text-blue-600 hover:scale-110 transition-all duration-200 rounded-xl shadow-sm"
              onClick={handleBackClick}
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Voltar</span>
            </Button>
          </div>

          {/* Center - Title */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center">
            <div className="flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer px-4 py-2 rounded-xl hover:bg-white/50 backdrop-blur-sm">
              <h1 className="text-xl sm:text-2xl font-bold text-blue-600">Guias e Modelos</h1>
            </div>
          </div>

          {/* Right side - User Info */}
          <div className="flex items-center gap-3 max-w-[200px] hover:bg-gray-50/80 hover:scale-105 rounded-xl p-2 transition-all duration-200 cursor-pointer shadow-sm">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">Usuário</p>
              <p className="text-xs text-gray-500 -mt-0.5 flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                Offline
              </p>
            </div>
          </div>
        </header>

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
                    Guias e Modelos Oficiais da AGT
                  </h1>
                </CardContent>
              </Card>

              {/* Grid de Categorias */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                {categories.map((category, index) => {
                  const Icon = category.icon
                  return (
                    <Card
                      key={index}
                      className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group"
                      onClick={() => handleCategoryClick(category.title, category.url)}
                    >
                      <CardContent className="p-6 text-center text-white">
                        <div className="mb-4 flex justify-center">
                          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                            <Icon className="w-6 h-6" />
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold mb-2">{category.title}</h3>
                        <p className="text-sm opacity-90">{category.description}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Seção de Documentos Recentes */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-800">Documentos Recentes</h2>

                <div className="space-y-3">
                  {recentDocuments.map((doc, index) => (
                    <Card
                      key={index}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                              <FileText className="w-5 h-5 text-white" />
                            </div>
                            <div className="text-white min-w-0 flex-1">
                              <h3 className="font-semibold text-sm sm:text-base mb-1 truncate">{doc.title}</h3>
                              <div className="flex items-center gap-2 text-xs sm:text-sm opacity-90">
                                <Calendar className="w-3 h-3" />
                                <span>Atualizado em {doc.date}</span>
                              </div>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-white hover:bg-white/20 flex-shrink-0"
                            onClick={() => handleDownload(doc.title, doc.downloadUrl)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Seção de Ajuda */}
              <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <HelpCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-900 mb-2">Precisa de Ajuda?</h3>
                      <p className="text-blue-700 text-sm leading-relaxed">
                        Se você não encontrar o documento que procura ou tiver dúvidas sobre como preenchê-lo, entre em
                        contato com nosso suporte ou consulte a seção de FAQ.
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
