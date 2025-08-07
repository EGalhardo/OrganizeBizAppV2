import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Building, FileText, Lightbulb, Users } from 'lucide-react'

export default function InapemPage() {
  const inapemServices = [
    {
      title: "Registo de Empresas",
      description: "Apoio na formalização e registo de micro, pequenas e médias empresas.",
      icon: Building,
      link: "https://www.inapem.gov.ao/servicos-online/registo-de-empresas",
    },
    {
      title: "Licenciamento Simplificado",
      description: "Processos simplificados para obtenção de licenças de atividade.",
      icon: FileText,
      link: "https://www.inapem.gov.ao/servicos-online/licenciamento-simplificado",
    },
    {
      title: "Consultoria e Capacitação",
      description: "Programas de consultoria e formação para empreendedores e gestores.",
      icon: Lightbulb,
      link: "https://www.inapem.gov.ao/servicos-online/consultoria-e-capacitacao",
    },
    {
      title: "Apoio ao Empreendedorismo",
      description: "Iniciativas e programas de fomento ao empreendedorismo em Angola.",
      icon: Users,
      link: "https://www.inapem.gov.ao/servicos-online/apoio-ao-empreendedorismo",
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>INAPEM - Instituto Nacional de Apoio às MPME</CardTitle>
              <CardDescription>
                Acesse os serviços e informações do INAPEM para micro, pequenas e médias empresas.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {inapemServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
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
                      <Button asChild className="w-full">
                        <a href={service.link} target="_blank" rel="noopener noreferrer">
                          Acessar <ExternalLink className="h-4 w-4 ml-2" />
                        </a>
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
