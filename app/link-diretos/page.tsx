"use client"

import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
  BookOpen,
  HelpCircle,
  Calendar,
  ChevronRight,
  ExternalLink,
  ArrowLeft,
  User,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth-guard"

export default function LinkDiretosPage() {
  const router = useRouter()

  const services = [
    {
      id: "agt-dashboard",
      title: "Painel AGT",
      description: "Portal principal para serviços da AGT",
      icon: LayoutDashboard,
      href: "https://agt.gov.ao/dashboard",
      badge: "Contêiner",
      external: true,
    },
    {
      id: "tax-portal",
      title: "Portal Tributário",
      description: "Declarações e pagamentos de impostos",
      icon: FileText,
      href: "https://agt.gov.ao/tax-portal",
      external: true,
    },
    {
      id: "employee-portal",
      title: "Portal do Funcionário",
      description: "Recursos de RH e para funcionários",
      icon: Users,
      href: "https://agt.gov.ao/employee-portal",
      external: true,
    },
    {
      id: "reports-analytics",
      title: "Relatórios e Análises",
      description: "Insights de dados e relatórios",
      icon: BarChart3,
      href: "https://agt.gov.ao/reports",
      external: true,
    },
    {
      id: "documentation",
      title: "Documentação",
      description: "Guias e documentos oficiais",
      icon: BookOpen,
      href: "/guias-e-modelos",
      external: false,
    },
    {
      id: "support-center",
      title: "Centro de Suporte",
      description: "Obtenha ajuda e entre em contato com o suporte",
      icon: HelpCircle,
      href: "https://agt.gov.ao/support",
      external: true,
    },
    {
      id: "calendar-events",
      title: "Calendário e Eventos",
      description: "Datas e prazos importantes",
      icon: Calendar,
      href: "https://agt.gov.ao/calendar",
      external: true,
    },
  ]

  const handleBackClick = () => {
    router.push("/agt")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white overflow-x-hidden">
        {/* Custom Header with Back Button */}
        <header className="bg-gradient-to-r from-white via-blue-50/30 to-white border-b border-gray-200/60 px-3 sm:px-4 lg:px-8 h-14 sm:h-16 flex items-center justify-between sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/95">
          {/* Left side - Back Arrow */}
          <div className="flex items-center flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 sm:h-10 sm:w-10 hover:bg-blue-50 hover:text-blue-600 hover:scale-110 transition-all duration-200 rounded-xl shadow-sm"
              onClick={handleBackClick}
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="sr-only">Voltar</span>
            </Button>
          </div>

          {/* Center - Title */}
          <div className="flex-1 flex items-center justify-center px-2">
            <div className="flex items-center justify-center hover:scale-105 transition-transform duration-300 cursor-pointer px-2 sm:px-4 py-1 sm:py-2 rounded-xl hover:bg-white/50 backdrop-blur-sm">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600 truncate">Links Diretos</h1>
            </div>
          </div>

          {/* Right side - User Info */}
          <div className="flex items-center gap-2 sm:gap-3 max-w-[120px] sm:max-w-[200px] hover:bg-gray-50/80 hover:scale-105 rounded-xl p-1 sm:p-2 transition-all duration-200 cursor-pointer shadow-sm flex-shrink-0">
            <div className="w-7 h-7 sm:w-9 sm:h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
              <User className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
            <div className="hidden sm:block min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate">Usuário</p>
              <p className="text-xs text-gray-500 -mt-0.5 flex items-center gap-1">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full"></div>
                <span className="truncate">Offline</span>
              </p>
            </div>
          </div>
        </header>

        <div className="flex min-h-0">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block flex-shrink-0">
            <Sidebar activeTab="link-diretos" />
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0 px-3 sm:px-4 lg:px-8 py-3 sm:py-4 lg:py-6 pb-16 sm:pb-20 lg:pb-6">
            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
              {/* Header Principal */}
              <Card className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 shadow-lg">
                <CardContent className="p-4 sm:p-6 lg:p-8 text-center">
                  <h1 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-white leading-tight">
                    Links Diretos para Serviços AGT
                  </h1>
                  <p className="text-blue-100 mt-2 text-xs sm:text-sm lg:text-base leading-relaxed">
                    Acesso rápido aos principais portais e serviços da Administração Geral Tributária
                  </p>
                </CardContent>
              </Card>

              {/* Lista de Serviços */}
              <div className="space-y-2 sm:space-y-3">
                {services.map((service) => {
                  const Icon = service.icon
                  const CardComponent = service.external ? "a" : Link

                  return (
                    <CardComponent
                      key={service.id}
                      href={service.href}
                      target={service.external ? "_blank" : undefined}
                      rel={service.external ? "noopener noreferrer" : undefined}
                      className="block"
                    >
                      <Card className="bg-gradient-to-r from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer group">
                        <CardContent className="p-3 sm:p-4 lg:p-6">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                              {/* Icon */}
                              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-white/30 transition-colors duration-300">
                                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                                    {service.title}
                                  </h3>
                                  {service.badge && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-orange-500 text-white text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0"
                                    >
                                      {service.badge}
                                    </Badge>
                                  )}
                                  {service.external && (
                                    <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 text-white/70 flex-shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm text-blue-100 truncate">{service.description}</p>
                              </div>
                            </div>

                            {/* Arrow */}
                            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-white/70 flex-shrink-0 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                          </div>
                        </CardContent>
                      </Card>
                    </CardComponent>
                  )
                })}
              </div>

              {/* Seção de Ajuda */}
              <Card className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 shadow-lg">
                <CardContent className="p-4 sm:p-6 lg:p-8">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                      </div>
                    </div>
                    <div className="text-white min-w-0">
                      <h3 className="text-base sm:text-lg lg:text-xl font-bold mb-2">Precisa de Ajuda?</h3>
                      <p className="text-xs sm:text-sm lg:text-base opacity-90 leading-relaxed">
                        Se tiver dificuldades para acessar algum dos serviços, consulte nossa seção de
                        <Link href="/perguntas-frequentes" className="underline hover:text-blue-200 mx-1">
                          Perguntas Frequentes
                        </Link>
                        ou entre em contato com o suporte.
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
