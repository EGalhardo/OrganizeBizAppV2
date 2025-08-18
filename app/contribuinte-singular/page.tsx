"use client"
import { useRouter } from "next/navigation"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { FileText, Info } from "lucide-react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function ContribuinteSingularPage() {
  const router = useRouter()

  const services = [
    {
      title: "Solicitar Número de Identificação Fiscal",
      description: "Solicite a emissão do seu NIF.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/contribuinte-singular//solicitar-numero-de-identificacao-fiscal",
    },
    {
      title: "Consultar Número de Identificação Fiscal",
      description: "Consulte o seu NIF.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/consultar-nif",
    },
    {
      title: "Suspender/Cessar Identificação Fiscal",
      description: "Suspenda ou cesse a sua identificação fiscal.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/contribuinte-singular//suspender-cessar-identificacao-fiscal",
    },
    {
      title: "Cadastro de Contribuinte Singular sem Atividade",
      description: "Cadastre-se como contribuinte singular sem atividade.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/contribuinte-singular//cadastro-singular-sem-actividade",
    },
    {
      title: "Cadastro de Contribuinte Singular com Atividade",
      description: "Cadastre-se como contribuinte singular com atividade.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/contribuinte-singular//cadastro-singular-com-actividade",
    },
    {
      title: "Saiba Mais",
      description: "Obtenha informações adicionais sobre o contribuinte singular.",
      icon: Info,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/contribuinte-singular/",
    },
  ]

  const handleCardClick = (href: string) => {
    window.open(href, "_blank")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Contribuinte Singular" showBackButton={true} onBackClick={() => router.back()} />

        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Contribuinte Singular</h1>
              <p className="text-gray-600">
                Acesse os serviços e informações essenciais para contribuintes singulares.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => {
                const IconComponent = service.icon
                return (
                  <div
                    key={index}
                    onClick={() => handleCardClick(service.href)}
                    className="group bg-blue-600 text-white p-6 rounded-lg cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                        <IconComponent className="h-6 w-6" />
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                    <p className="text-blue-100 text-sm">{service.description}</p>
                  </div>
                )
              })}
            </div>
          </main>
        </div>

        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
