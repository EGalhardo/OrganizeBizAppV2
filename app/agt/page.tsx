import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, BookOpen, FileText, Info } from 'lucide-react'

export default function AgtPage() {
  const agtServices = [
    {
      title: "Portal do Contribuinte",
      description: "Acesse seus dados fiscais, emita guias e consulte sua situação tributária.",
      link: "https://portaldocontribuinte.minfin.gov.ao/",
      icon: FileText,
    },
    {
      title: "Legislação Tributária",
      description: "Consulte a legislação atualizada sobre impostos e taxas em Angola.",
      link: "https://www.agt.minfin.gov.ao/PortalAGT/#!/legislacao",
      icon: BookOpen,
    },
    {
      title: "Serviços Online",
      description: "Realize diversos serviços fiscais sem sair de casa, de forma rápida e segura.",
      link: "https://www.agt.minfin.gov.ao/PortalAGT/#!/servicos-online",
      icon: ExternalLink,
    },
    {
      title: "Perguntas Frequentes (FAQ)",
      description: "Encontre respostas para as dúvidas mais comuns sobre os serviços da AGT.",
      link: "https://www.agt.minfin.gov.ao/PortalAGT/#!/perguntas-frequentes",
      icon: Info,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Administração Geral Tributária (AGT)</CardTitle>
              <CardDescription>
                Acesse os principais serviços e informações da AGT para gerenciar suas obrigações fiscais.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {agtServices.map((service, index) => {
                const Icon = service.icon
                return (
                  <Card key={index} className="flex flex-col">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                      <div className="p-3 rounded-full bg-blue-100 text-blue-600">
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
