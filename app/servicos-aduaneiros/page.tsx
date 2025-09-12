"use client"

import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { ProtectedRoute } from "@/components/auth-guard"
import { Card, CardContent } from "@/components/ui/card"
import { Plane, Package, Scale, Shield, Mail, Truck, MapPin, Users, FileText } from "lucide-react"

export default function ServicosAduaneirosPage() {
  const servicosAduaneiros = [
    {
      id: 1,
      title: "Informação para Viajantes",
      description: "Orientações e regulamentos para viajantes.",
      icon: Plane,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//viajantes",
    },
    {
      id: 2,
      title: "Informação Sobre Importação e Exportação",
      description: "Detalhes sobre processos de importação e exportação.",
      icon: Package,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//importacao-e-exportacao",
    },
    {
      id: 3,
      title: "Pauta Aduaneira",
      description: "Consulta da pauta aduaneira e tarifas.",
      icon: Scale,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//pauta-aduaneira",
    },
    {
      id: 4,
      title: "Operador Econômico Autorizado",
      description: "Informações sobre o estatuto de OEA.",
      icon: Shield,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//operador-economico-autorizado",
    },
    {
      id: 5,
      title: "Correios e Encomendas Postais",
      description: "Regulamentos para envios postais.",
      icon: Mail,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//correios-e-encomendas-postais",
    },
    {
      id: 6,
      title: "Trânsito de Mercadorias",
      description: "Normas para o trânsito de mercadorias.",
      icon: Truck,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//transito-de-mercadorias",
    },
    {
      id: 7,
      title: "Informações Sobre Delegações e Postos Aduaneiros",
      description: "Localização e contactos de delegações.",
      icon: MapPin,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//delegacoes-e-postos-aduaneiros",
    },
    {
      id: 8,
      title: "Informações Sobre Despachantes e Caixeiros",
      description: "Lista e contactos de profissionais.",
      icon: Users,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//despachantes-e-caixeiros",
    },
    {
      id: 9,
      title: "Coletânea dos Pareceres de Classificação Pautal",
      description: "Documentos e pareceres oficiais.",
      icon: FileText,
      link: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//colectanea-dos-pareceres-de-classificacao-pautal",
    },
  ]

  const handleCardClick = (link: string) => {
    window.open(link, "_blank", "noopener,noreferrer")
  }

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen w-full">
        <TopHeader title="Serviços Aduaneiros" showBackButton={true} />
        <div className="flex flex-1">
          <Sidebar activeTab="" />
          <main className="flex-1 p-4 md:p-6 bg-white dark:bg-white">
            <div className="max-w-6xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Serviços Aduaneiros</h1>
                <p className="text-gray-600">
                  Explore os diversos serviços e informações disponibilizados pela Alfândega.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {servicosAduaneiros.map((servico) => {
                  const IconComponent = servico.icon
                  return (
                    <Card
                      key={servico.id}
                      className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group"
                      onClick={() => handleCardClick(servico.link)}
                    >
                      <CardContent className="p-6 text-center text-white">
                        <div className="mb-4 flex justify-center">
                          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                            <IconComponent className="w-6 h-6" />
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold mb-2">{servico.title}</h3>
                        <p className="text-sm opacity-90">{servico.description}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
