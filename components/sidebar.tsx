'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, Package, Users, ShoppingCart, DollarSign, Banknote, Calendar, FileText, MessageSquare, HelpCircle, Settings, BarChart, Target, Wallet, CreditCard, RefreshCw, Receipt, Handshake, UserPlus, TrendingUp, Clock, ListChecks, Mail, Building, Briefcase, BookOpen, FileQuestion, Phone, LogOut, Menu, Package2, Bell } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useMobile } from "@/hooks/use-mobile" // Changed import from useIsMobile to useMobile

export function Sidebar() {
  const pathname = usePathname()
  const isMobile = useMobile() // Changed usage from useIsMobile() to useMobile()

  const navItems = [
    { name: "Início", href: "/inicio", icon: Home },
    { name: "Caixa", href: "/caixa", icon: DollarSign },
    { name: "Estoque", href: "/estoque", icon: Package },
    { name: "Clientes", href: "/clientes", icon: Users },
    { name: "Fornecedores", href: "/fornecedores", icon: ShoppingCart },
    { name: "Pagamentos", href: "/pagamentos", icon: Banknote },
    { name: "Transferências", href: "/transferencias", icon: RefreshCw },
    { name: "Usuários", href: "/usuarios", icon: Users },
    { name: "Agendamentos", href: "/agendamentos", icon: Calendar },
    { name: "Orçamentos", href: "/orcamentos", icon: FileText },
    { name: "Análise", href: "/analise", icon: BarChart },
    { name: "Relatório", href: "/relatorio", icon: Receipt },
    { name: "Metas", href: "/metas", icon: Target },
    { name: "Carteira", href: "/carteira", icon: Wallet },
    { name: "Plano Atual", href: "/plano-atual", icon: CreditCard },
    { name: "Método de Pagamento", href: "/metodo-de-pagamento", icon: CreditCard },
    { name: "Renovar Assinatura", href: "/renovar-assinatura", icon: RefreshCw },
    { name: "Histórico de Cobrança", href: "/historico-cobranca", icon: Receipt },
    { name: "Assinatura", href: "/assinatura", icon: Handshake },
    { name: "Afiliados", href: "/afiliados", icon: UserPlus },
    { name: "Indicados", href: "/indicados", icon: UserPlus },
    { name: "Total Ganho", href: "/total-ganho", icon: TrendingUp },
    { name: "Rendimento Mensal", href: "/rendimento-mensal", icon: TrendingUp },
    { name: "Trabalhadores", href: "/trabalhadores", icon: Briefcase },
    { name: "Agendar Tarefas", href: "/agendar-tarefas", icon: Clock },
    { name: "Tarefas Agendadas", href: "/tarefas-agendadas", icon: ListChecks },
    { name: "Mensagens", href: "/mensagens", icon: MessageSquare },
    { name: "Perguntas Frequentes", href: "/perguntas-frequentes", icon: HelpCircle },
    { name: "Configuração", href: "/configuracao", icon: Settings },
    { name: "Email", href: "/email", icon: Mail },
    { name: "INAPEM", href: "/inapem", icon: Building },
    { name: "AGT", href: "/agt", icon: BookOpen },
    { name: "Serviços Fiscais", href: "/servicos-fiscais", icon: FileText },
    { name: "Serviços Aduaneiros", href: "/servicos-aduaneiros", icon: Package },
    { name: "Serviços Eletrónicos", href: "/servicos-electronicos", icon: Mail },
    { name: "Contribuinte Singular", href: "/contribuinte-singular", icon: Users },
    { name: "Contribuinte Colectivo", href: "/contribuinte-colectivo", icon: Users },
    { name: "Tributação Especial", href: "/tributacao-especial", icon: FileText },
    { name: "Consulta Situação", href: "/consulta-situacao", icon: FileQuestion },
    { name: "Links Diretos", href: "/link-diretos", icon: Link },
    { name: "Unitel Money", href: "/unitel-money", icon: DollarSign },
    { name: "Multicaixa Express", href: "/multicaixa-express", icon: DollarSign },
    { name: "Pagamento por Referência", href: "/pagamento-por-referencia", icon: DollarSign },
    { name: "Débito Direto", href: "/debito-direto", icon: DollarSign },
    { name: "Cancelar Assinatura", href: "/cancelar-assinatura", icon: CreditCard },
    { name: "Termos e Políticas", href: "/termos-e-politicas", icon: FileText },
    { name: "Contactos", href: "/contactos", icon: Phone },
    { name: "Assistência IA", href: "/assistencia-ia", icon: MessageSquare },
    { name: "Guias e Modelos", href: "/guias-e-modelos", icon: BookOpen },
  ]

  const renderNavItems = (items: typeof navItems) => (
    <nav className="grid items-start gap-2 px-2 text-sm font-medium lg:px-4">
      {items.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50",
            pathname === item.href && "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-50"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.name}
        </Link>
      ))}
    </nav>
  )

  return (
    <>
      {isMobile ? (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden">
              <Menu className="h-5 w-5" /> {/* Replaced MenuIcon with Menu from lucide-react */}
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col">
            <Link href="#" className="flex items-center gap-2 text-lg font-semibold">
              <Package2 className="h-6 w-6" /> {/* Replaced Package2Icon with Package2 from lucide-react */}
              <span className="sr-only">Acme Inc</span>
            </Link>
            <ScrollArea className="flex-1 py-2">
              {renderNavItems(navItems)}
            </ScrollArea>
            <div className="mt-auto p-4">
              <Button variant="ghost" className="w-full justify-start">
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <div className="hidden border-r bg-gray-100/40 lg:block dark:bg-gray-800/40">
          <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-[60px] items-center border-b px-6">
              <Link className="flex items-center gap-2 font-semibold" href="#">
                <Package2 className="h-6 w-6" /> {/* Replaced Package2Icon with Package2 from lucide-react */}
                <span className="">Acme Inc</span>
              </Link>
              <Button className="ml-auto h-8 w-8" size="icon" variant="outline">
                <Bell className="h-4 w-4" /> {/* Replaced BellIcon with Bell from lucide-react */}
                <span className="sr-only">Toggle notifications</span>
              </Button>
            </div>
            <ScrollArea className="flex-1 py-2">
              {renderNavItems(navItems)}
            </ScrollArea>
            <div className="mt-auto p-4">
              <Button variant="ghost" className="w-full justify-start">
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
