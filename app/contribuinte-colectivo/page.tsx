"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { useRouter } from "next/navigation"
import { Building, Search, ReceiptText, ScrollText, FileIcon as FileInvoice } from "lucide-react"
import { ProtectedRoute } from "@/components/auth-guard"

export default function ContribuinteColectivoPage() {
  const router = useRouter()

  const services = [
    {
      title: "Cadastro no Portal do Contribuinte",
      icon: <Building className="h-8 w-8 text-white" />,
      href: "https://portaldocontribuinte.minfin.gov.ao/",
    },
    {
      title: "Consultar NIF",
      icon: <Search className="h-8 w-8 text-white" />,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/consultar-nif",
    },
    {
      title: "Obter Nota de Liquidação e Recibo de Pagamento",
      icon: <ReceiptText className="h-8 w-8 text-white" />,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/servicos/consultar-dli-dar",
    },
    {
      title: "Solicitar Declaração de Não Devedor",
      icon: <ScrollText className="h-8 w-8 text-white" />,
      href: "https://portaldocontribuinte.minfin.gov.ao/",
    },
    {
      title: "Emitir Faturas",
      icon: <FileInvoice className="h-8 w-8 text-white" />,
      href: "https://portaldocontribuinte.minfin.gov.ao/",
    },
  ]

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen">
        <TopHeader title="Contribuinte Colectivo" showBackButton={true} onBackClick={() => router.back()} />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-4 md:p-6 bg-white overflow-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((service, index) => (
                <Link key={index} href={service.href} target="_blank" rel="noopener noreferrer" className="block">
                  <Card className="bg-[#2e70f0] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 h-48 group cursor-pointer">
                    <CardContent className="flex flex-col items-center justify-center p-6 text-center h-full">
                      <div className="p-2 rounded-full group-hover:bg-white/30 transition-colors duration-300">
                        {service.icon}
                      </div>
                      <h2 className="mt-4 text-lg font-semibold leading-tight">{service.title}</h2>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </main>
        </div>
        <BottomNav />
      </div>
    </ProtectedRoute>
  )
}
