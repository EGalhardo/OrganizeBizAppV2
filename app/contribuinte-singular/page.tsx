"use client" // This page needs to be a client component to use useRouter

import Link from "next/link"
import { useRouter } from "next/navigation" // Import useRouter
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { FileText, Info } from "lucide-react"

export default function ContribuinteSingularPage() {
  const router = useRouter() // Initialize useRouter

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

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader
        title="Contribuinte Singular"
        showBackButton={true}
        onBackClick={() => router.back()} // Add onBackClick handler
      />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" />
        </div>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-50">Contribuinte Singular</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Acesse os serviços e informações essenciais para contribuintes singulares.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <Link key={index} href={service.href} className="group" target="_blank" rel="noopener noreferrer">
                  <Card className="h-full flex flex-col justify-between transition-all duration-200 ease-in-out transform hover:scale-105 hover:shadow-lg dark:hover:shadow-xl bg-[#2e70f0]">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-lg font-medium text-white">{service.title}</CardTitle>
                      <service.icon className="h-6 w-6 text-white group-hover:text-white" />
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-white">{service.description}</p>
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
