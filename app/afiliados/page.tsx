"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Copy, DollarSign, Users, Percent, Info, PlayCircle, CheckCircle } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { BottomNav } from "@/components/bottom-nav"
import { Sidebar } from "@/components/sidebar"

export default function AfiliadosPage() {
  const affiliateLink = "https://seusite.com/afiliado?ref=seucodigo" // Placeholder link

  const copyToClipboard = () => {
    navigator.clipboard.writeText(affiliateLink)
    alert("Link de afiliado copiado!")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <TopHeader
        title="Programa de Afiliados"
        // Removed leftContent and onLeftContentClick props to default to the Menu icon and its dropdown
      />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="afiliados" />
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-6 max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            {/* Header Section */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Programa de Afiliados</h1>
              <p className="text-lg text-gray-600">Ganhe comissões indicando nossos serviços!</p>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Link href="/indicados" className="block">
                {" "}
                {/* Added Link wrapper */}
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">N° Indicados</CardTitle>
                    <Users className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">123</div>
                  </CardContent>
                </Card>
              </Link>
              {/* Wrap the "Total Ganho" card with a Link */}
              <Link href="/total-ganho" className="block">
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Ganho</CardTitle>
                    <DollarSign className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">Kz 1.234,56</div>
                  </CardContent>
                </Card>
              </Link>
              {/* Link for Rendimento Mensal */}
              <Link href="/rendimento-mensal" className="block">
                <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rendimento Mensal</CardTitle>
                    <Percent className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">Kz 30.000</div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Affiliate Link Section */}
            <Card className="border-[#E6E6E6]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link href="#" className="text-blue-600 hover:underline">
                    Seu Link de Afiliado
                  </Link>
                  <Info className="h-4 w-4 text-gray-500" />
                </CardTitle>
                <CardDescription>Compartilhe este link para começar a ganhar.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2">
                  <Input readOnly value={affiliateLink} className="flex-1" />
                  <Button onClick={copyToClipboard} variant="outline" size="icon">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* How It Works Section */}
            <Card className="border-[#E6E6E6] hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-5 w-5 text-blue-600" />
                  Como Funciona?
                </CardTitle>
                <CardDescription>Entenda o processo em três passos simples.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold">Compartilhe seu link exclusivo</h3>
                    <p className="text-sm text-gray-600">
                      Divulgue o seu link de afiliado nas redes sociais, no blog, por mensagem ou diretamente com amigos
                      e clientes. Quanto mais pessoas alcançadas, maiores as suas chances de ganhar.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold">Ganhe 100 Kz por cada nova assinatura</h3>
                    <p className="text-sm text-gray-600">
                      Sempre que alguém se cadastrar através do seu link e ativar a assinatura pela primeira vez, você
                      recebe 100 Kz de recompensa.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold">Ganhe 100 Kz todos os meses com cada renovação</h3>
                    <p className="text-sm text-gray-600">
                      Enquanto o indicado mantiver a assinatura ativa, você continuará a receber 100 Kz por mês, de
                      forma recorrente.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ready to Start Section */}
            <Card className="border-[#E6E6E6]">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Pronto para Começar?
                </CardTitle>
                <CardDescription>Comece a ganhar hoje mesmo!</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Button
                  size="lg"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold w-full sm:w-auto px-10 py-5" // Changed w-[80%] to w-full
                >
                  Ver Detalhes do Programa
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="afiliados" />
      </div>
    </div>
  )
}
