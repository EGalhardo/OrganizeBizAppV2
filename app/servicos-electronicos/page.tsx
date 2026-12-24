"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { FileText, Receipt, User, Smartphone, Gauge, Calculator, Gavel, Car, Book, Headset, Info } from "lucide-react"
import { useRouter } from "next/navigation"

export default function ServicosElectronicosPage() {
  const router = useRouter()

  const services = [
    {
      title: "Consultar NIF",
      description: "Consulte o seu Número de Identificação Fiscal.",
      icon: FileText,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/consultar-nif",
    },
    {
      title: "Consultar Nota de Liquidação e Recibo de Pagamento",
      description: "Acesse suas notas de liquidação e recibos de pagamento.",
      icon: Receipt,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/consultar-dli-dar",
    },
    {
      title: "Portal do Contribuinte",
      description: "Acesse o portal para contribuintes e gerencie suas obrigações fiscais.",
      icon: User,
      href: "https://portaldocontribuinte.minfin.gov.ao/",
    },
    {
      title: "Asycuda World",
      description: "Sistema de gestão aduaneira para importação e exportação.",
      icon: Smartphone, // Using smartphone as a generic icon for a system/platform
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/asycuda-world",
    },
    {
      title: "AGT Mobile",
      description: "Acesse os serviços da AGT através do seu dispositivo móvel.",
      icon: Smartphone,
      href: "https://play.google.com/store/apps/details?id=com.companyname.Agtmovel&pli=1",
    },
    {
      title: "Sistema de Medição Fiscal (SMF)",
      description: "Informações sobre o sistema de medição fiscal.",
      icon: Gauge,
      href: "#", // Placeholder, as no specific link was provided for this
    },
    {
      title: "Simulador Tributário",
      description: "Simule seus impostos e obrigações fiscais.",
      icon: Calculator,
      href: "https://quiosqueagt.minfin.gov.ao/simulador",
    },
    {
      title: "Leilão Online de Mercadoria",
      description: "Participe de leilões online de mercadorias apreendidas.",
      icon: Gavel,
      href: "https://leilaoagt.minfin.gov.ao/leilao",
    },
    {
      title: "Imposto Sobre os Veículos Motorizados (IVM)",
      description: "Informações e pagamento do Imposto Sobre os Veículos Motorizados.",
      icon: Car,
      href: "https://quiosqueagt.minfin.gov.ao/ivm",
    },
    {
      title: "Biblioteca Digital",
      description: "Acesse documentos e publicações fiscais e aduaneiras.",
      icon: Book,
      href: "https://bibliotecadigital.minfin.gov.ao/biblioteca",
    },
    {
      title: "Central de Apoio ao Contribuinte",
      description: "Obtenha suporte e esclareça suas dúvidas.",
      icon: Headset,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-eletronicos//central-de-apoio-ao-contribuinte",
    },
    {
      title: "Saiba Mais",
      description: "Informações adicionais sobre os serviços eletrónicos.",
      icon: Info,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos-eletronicos/", // Updated link
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-white dark:bg-white">
      <TopHeader showBackButton={true} onBackClick={() => router.back()} title="Serviços Electrónicos" />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Serviços Electrónicos</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((service, index) => {
                const cartao = (
                  <Card className="flex flex-col items-center justify-center p-4 text-center bg-[#2e70f0] text-white hover:bg-blue-700 transition-colors h-full aspect-square">
                    <CardContent className="p-0 flex flex-col items-center justify-center flex-grow min-h-[180px]">
                      <service.icon className="h-8 w-8 mb-2 text-white" />
                      <CardTitle className="text-lg font-semibold text-white">{service.title}</CardTitle>
                      <CardDescription className="text-sm text-white opacity-90">{service.description}</CardDescription>
                    </CardContent>
                  </Card>
                )
                // Serviços sem destino (href "#") não abrem link vazio
                return service.href === "#" ? (
                  <div key={index} className="block opacity-70 cursor-not-allowed" aria-disabled="true">
                    {cartao}
                  </div>
                ) : (
                  <Link href={service.href} key={index} className="block" target="_blank" rel="noopener noreferrer">
                    {cartao}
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
