import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plane, Package, Scale, ShieldCheck, Mail, Truck, Building, UserCog, ScrollText } from "lucide-react"
import Link from "next/link"

export default function ServicosAduaneirosPage() {
  const serviceItems = [
    {
      title: "Informação para Viajantes",
      description: "Orientações e regulamentos para viajantes.",
      icon: Plane,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//viajantes",
    },
    {
      title: "Informação Sobre Importação e Exportação",
      description: "Detalhes sobre processos de importação e exportação.",
      icon: Package,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//importacao-e-exportacao",
    },
    {
      title: "Pauta Aduaneira",
      description: "Consulta da pauta aduaneira e tarifas.",
      icon: Scale,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//pauta-aduaneira",
    },
    {
      title: "Operador Económico Autorizado",
      description: "Informações sobre o estatuto de OEA.",
      icon: ShieldCheck,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//operador-economico-autorizado",
    },
    {
      title: "Correios e Encomendas Postais",
      description: "Regulamentos para envios postais.",
      icon: Mail,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//correios-e-encomendas-postais",
    },
    {
      title: "Trânsito de Mercadorias",
      description: "Normas para o trânsito de mercadorias.",
      icon: Truck,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//transito-de-mercadorias",
    },
    {
      title: "Informações Sobre Delegações e Postos Aduaneiros",
      description: "Localização e contactos de delegações.",
      icon: Building,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//delegacoes-e-postos-aduaneiros",
    },
    {
      title: "Informações Sobre Despachantes e Caixeiros",
      description: "Lista e contactos de profissionais.",
      icon: UserCog,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//despachantes-e-caixeiros",
    },
    {
      title: "Coletânea dos Pareceres de Classificação Pautal",
      description: "Documentos e pareceres oficiais.",
      icon: ScrollText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-aduaneiros//colectanea-dos-pareceres-de-classificacao-pautal",
    },
  ]

  return (
    <div className="flex flex-col min-h-screen w-full">
      <TopHeader title="Serviços Aduaneiros" showBackButton={true} />
      <div className="flex flex-1">
        <Sidebar activeTab="" />
        <main className="flex-1 p-4 md:p-6 bg-white dark:bg-white">
          {" "}
          {/* Fundo da tela alterado para branco */}
          <div className="max-w-6xl mx-auto bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-50">Serviços Aduaneiros</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Explore os diversos serviços e informações disponibilizados pela Alfândega.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {serviceItems.map((item, index) => {
                const Icon = item.icon
                return (
                  <Link href={item.href} key={index} className="block" target="_blank" rel="noopener noreferrer">
                    <Card className="h-full flex flex-col justify-between bg-[#2e70f0] hover:shadow-lg transition-shadow duration-200 ease-in-out cursor-pointer">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-lg font-medium text-white">{item.title}</CardTitle>
                        <Icon className="h-6 w-6 text-white" />
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-white">{item.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
