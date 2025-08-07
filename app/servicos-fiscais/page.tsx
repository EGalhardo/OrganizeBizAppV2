"use client"

import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import {
  FileText,
  BookOpen,
  Receipt,
  ClipboardList,
  Landmark,
  CalendarDays,
  Gavel,
  Globe,
  DollarSign,
} from "lucide-react"
import Link from "next/link"

export default function ServicosFiscaisPage() {
  const fiscalServices = [
    {
      title: "Informações Sobre Impostos",
      description: "Detalhes sobre os diversos tipos de impostos.",
      icon: DollarSign,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//impostos",
    },
    {
      title: "Regime das MPME",
      description: "Regulamentação fiscal para Micro, Pequenas e Médias Empresas.",
      icon: Landmark,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//novo-menu-7",
    },
    {
      title: "Regime Jurídico das Facturas e Documentos Equivalentes",
      description: "Normas para emissão e validade de faturas.",
      icon: Receipt,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//novo-menu-3",
    },
    {
      title: "Regime Jurídico da Autofacturação",
      description: "Regras para a emissão de autofaturas.",
      icon: ClipboardList,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//regime-juridico-da-autotacturacao",
    },
    {
      title: "FATCA",
      description: "Foreign Account Tax Compliance Act.",
      icon: Globe,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//fatca",
    },
    {
      title: "Modelos Declarativos",
      description: "Formulários e modelos para declarações fiscais.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//modelos-declarativos",
    },
    {
      title: "Tributação Internacional",
      description: "Aspectos fiscais de operações transfronteiriças.",
      icon: Globe,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//tributacao-internacional",
    },
    {
      title: "Lei do Mecenato",
      description: "Legislação sobre incentivos fiscais para o mecenato.",
      icon: Gavel,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//lei-do-mecenato",
    },
    {
      title: "Calendário Fiscal",
      description: "Datas importantes para o cumprimento das obrigações fiscais.",
      icon: CalendarDays,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//calendario-fiscal",
    },
    {
      title: "Guia Fiscal",
      description: "Um guia completo sobre a legislação fiscal angolana.",
      icon: BookOpen,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-fiscais//guia-fiscal",
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Serviços Fiscais" showBackButton={true} />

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
                  Tudo sobre a Tributação para o seu Negócio
                </h1>
                <p className="text-sm sm:text-base text-blue-100 mt-2">
                  Acesse guias, modelos e informações essenciais para a gestão fiscal.
                </p>
              </CardContent>
            </Card>

            {/* Grid de Serviços Fiscais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {fiscalServices.map((service, index) => (
                <Link href={service.href} key={index} target="_blank" rel="noopener noreferrer">
                  <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group h-full">
                    <CardContent className="p-6 text-center text-white flex flex-col items-center justify-center h-full">
                      <div className="mb-4 flex justify-center">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                          {service.icon && <service.icon className="w-6 h-6" />}
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                      <p className="text-sm opacity-90">{service.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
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
