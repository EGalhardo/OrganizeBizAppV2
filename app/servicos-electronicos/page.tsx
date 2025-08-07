import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Laptop, Smartphone, Cloud, Shield, Wifi } from 'lucide-react'

export default function ServicosElectronicosPage() {
  const electronicServices = [
    {
      title: "Desenvolvimento de Websites",
      description: "Criação de websites modernos e responsivos para sua empresa.",
      icon: Laptop,
    },
    {
      title: "Aplicativos Móveis",
      description: "Desenvolvimento de aplicativos personalizados para iOS e Android.",
      icon: Smartphone,
    },
    {
      title: "Soluções em Nuvem",
      description: "Implementação e gestão de infraestrutura e serviços em nuvem.",
      icon: Cloud,
    },
    {
      title: "Segurança Cibernética",
      description: "Proteção de dados e sistemas contra ameaças digitais.",
      icon: Shield,
    },
    {
      title: "Conectividade e Redes",
      description: "Instalação e manutenção de redes e soluções de conectividade.",
      icon: Wifi,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Serviços Eletrónicos</CardTitle>
              <CardDescription>
                Oferecemos soluções tecnológicas para impulsionar a digitalização do seu negócio.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {electronicServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="grid gap-0.5">
                        <CardTitle className="text-lg">{service.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-muted-foreground">
                      {service.description}
                    </CardContent>
                    <div className="p-4 border-t">
                      <Button className="w-full">
                        Saiba Mais
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
