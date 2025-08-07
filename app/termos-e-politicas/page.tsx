import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { BookOpen, ShieldCheck, FileText } from 'lucide-react'

export default function TermosEPolicicasPage() {
  const termsAndPolicies = [
    {
      category: "Termos de Serviço",
      icon: BookOpen,
      items: [
        {
          title: "Aceitação dos Termos",
          content: "Ao utilizar a plataforma OrganizeBiz, você concorda em cumprir e estar vinculado a estes Termos de Serviço. Se você não concordar com qualquer parte dos termos, não poderá acessar o serviço."
        },
        {
          title: "Uso da Plataforma",
          content: "A OrganizeBiz concede a você uma licença limitada, não exclusiva e intransferível para acessar e usar a plataforma para seus fins comerciais internos, sujeita a estes Termos."
        },
        {
          title: "Modificações dos Termos",
          content: "Reservamo-nos o direito, a nosso exclusivo critério, de modificar ou substituir estes Termos a qualquer momento. É sua responsabilidade revisar estes Termos periodicamente para quaisquer alterações."
        },
      ]
    },
    {
      category: "Política de Privacidade",
      icon: ShieldCheck,
      items: [
        {
          title: "Coleta de Informações",
          content: "Coletamos informações pessoais que você nos fornece diretamente, como nome, endereço de e-mail, informações de contato e dados de pagamento, quando você se registra ou usa nossos serviços."
        },
        {
          title: "Uso das Informações",
          content: "Utilizamos as informações coletadas para fornecer, manter e melhorar nossos serviços, processar transações, enviar comunicações importantes e personalizar sua experiência."
        },
        {
          title: "Compartilhamento de Dados",
          content: "Não vendemos, alugamos ou trocamos suas informações pessoais com terceiros, exceto conforme necessário para fornecer nossos serviços, cumprir a lei ou proteger nossos direitos."
        },
      ]
    },
    {
      category: "Política de Cookies",
      icon: FileText,
      items: [
        {
          title: "O que são Cookies?",
          content: "Cookies são pequenos arquivos de texto armazenados em seu dispositivo quando você visita um site. Eles são amplamente utilizados para fazer os sites funcionarem de forma mais eficiente e para fornecer informações aos proprietários do site."
        },
        {
          title: "Como Usamos Cookies",
          content: "Utilizamos cookies para autenticação, preferências do usuário, análise de desempenho e publicidade. Isso nos ajuda a entender como você usa nosso site e a melhorar sua experiência."
        },
        {
          title: "Gerenciamento de Cookies",
          content: "Você pode controlar e/ou excluir cookies como desejar. Você pode excluir todos os cookies que já estão no seu computador e pode configurar a maioria dos navegadores para impedir que eles sejam colocados."
        },
      ]
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Termos e Políticas</CardTitle>
              <CardDescription>
                Leia nossos Termos de Serviço, Política de Privacidade e Política de Cookies.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              {termsAndPolicies.map((category, catIndex) => {
                const CategoryIcon = category.icon
                return (
                  <div key={catIndex}>
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                      <CategoryIcon className="h-6 w-6 text-blue-600" />
                      {category.category}
                    </h2>
                    <Accordion type="single" collapsible className="w-full">
                      {category.items.map((item, itemIndex) => (
                        <AccordionItem key={itemIndex} value={`item-${catIndex}-${itemIndex}`}>
                          <AccordionTrigger className="text-left font-semibold">
                            {item.title}
                          </AccordionTrigger>
                          <AccordionContent>
                            <p className="text-muted-foreground">{item.content}</p>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
