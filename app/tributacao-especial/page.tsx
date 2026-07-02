"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Sidebar } from "@/components/sidebar"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { useRouter } from "next/navigation"
import { ChevronRight, DollarSign, Factory, Gamepad2 } from "lucide-react"
import Link from "next/link"
import { ProtectedRoute } from "@/components/auth-guard"

export default function TributacaoEspecialPage() {
  const router = useRouter()

  const services = [
    {
      title: "Regime Fiscal do Sector Petrolífero",
      icon: <DollarSign className="h-8 w-8 text-white" />,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/tributacao-especial//regime-petrolifero",
    },
    {
      title: "Regime Fiscal do Sector Mineiro",
      icon: <Factory className="h-8 w-8 text-white" />,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/tributacao-especial//regime-mineiro",
    },
    {
      title: "Regime Fiscal da Actividade dos Jogos de Fortuna ou Azar",
      icon: <Gamepad2 className="h-8 w-8 text-white" />,
      href: "https://agt.minfin.gov.ao/PortalAGT/#!/tributacao-especial//regime-fiscal-da-actividade-dos-jogos",
    },
  ]

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full flex-col">
        <TopHeader title="Tributação Especial" onBackClick={() => router.back()} showBackButton={true} />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6 bg-white">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <Link href={service.href} key={index} target="_blank" rel="noopener noreferrer">
                  <Card className="flex flex-col items-center justify-center p-6 text-center bg-[#2e70f0] text-white shadow-lg transition-transform transform hover:scale-105 h-48">
                    <CardContent className="flex flex-col items-center justify-center p-0">
                      <div className="mb-4">{service.icon}</div>
                      <h2 className="text-xl font-semibold mb-2 leading-tight">{service.title}</h2>
                      <ChevronRight className="h-6 w-6 text-white" />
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
