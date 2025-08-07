'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, DollarSign, Package, Users, Truck, CreditCard, Repeat, User, Calendar, FileText, BarChart2, Target, Wallet, Bell, Settings, MessageSquare, Bot, HelpCircle, FileCheck, Building, Phone, Crown, ClipboardList, Mail, Handshake, TrendingUp, LineChart, Briefcase, CheckSquare, LayoutDashboard, ListChecks, MessageCircle, Globe, Mic, ArrowLeft } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useIsMobile } from '@/hooks/use-mobile' // Importação corrigida
import Image from 'next/image'

export function Sidebar() {
  const pathname = usePathname()
  const isMobile = useIsMobile() // Uso corrigido
  const [isExpanded, setIsExpanded] = useState(false)

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded)
  }

  const navItems = [
    {
      section: 'Geral',
      items: [
        { href: '/inicio', icon: Home, label: 'Início' },
        { href: '/caixa', icon: DollarSign, label: 'Caixa' },
        { href: '/estoque', icon: Package, label: 'Estoque' },
        { href: '/clientes', icon: Users, label: 'Clientes' },
        { href: '/fornecedores', icon: Truck, label: 'Fornecedores' },
        { href: '/pagamentos', icon: CreditCard, label: 'Pagamentos' },
        { href: '/transferencias', icon: Repeat, label: 'Transferências' },
        { href: '/usuarios', icon: User, label: 'Usuários' },
      ],
    },
    {
      section: 'Meu Negócio',
      items: [
        { href: '/orcamento', icon: FileText, label: 'Orçamentos' },
      ],
    },
    {
      section: 'Gestão de Equipe',
      items: [
        { href: '/trabalhadores', icon: Briefcase, label: 'Trabalhadores' },
        { href: '/agendar-tarefas', icon: Calendar, label: 'Agendar Tarefas' },
        { href: '/tarefas-agendadas', icon: CheckSquare, label: 'Tarefas Agendadas' },
      ],
    },
    {
      section: 'Análise e Relatórios',
      items: [
        { href: '/analise', icon: BarChart2, label: 'Análise' },
        { href: '/relatorio', icon: ClipboardList, label: 'Relatórios' },
        { href: '/metas', icon: Target, label: 'Metas' },
      ],
    },
    {
      section: 'Financeiro',
      items: [
        { href: '/carteira', icon: Wallet, label: 'Carteira' },
        { href: '/plano-atual', icon: Crown, label: 'Plano Atual' },
        { href: '/metodo-de-pagamento', icon: CreditCard, label: 'Método de Pagamento' },
        { href: '/historico-cobranca', icon: FileText, label: 'Histórico de Cobrança' },
        { href: '/assinatura', icon: Crown, label: 'Assinatura' },
      ],
    },
    {
      section: 'Afiliados',
      items: [
        { href: '/afiliados', icon: Handshake, label: 'Afiliados' },
        { href: '/indicados', icon: Users, label: 'Indicados' },
        { href: '/total-ganho', icon: DollarSign, label: 'Total Ganho' },
        { href: '/rendimento-mensal', icon: LineChart, label: 'Rendimento Mensal' },
      ],
    },
    {
      section: 'Notificações',
      items: [
        { href: '/configuracao', icon: Settings, label: 'Configuração' },
        { href: '/mensagens', icon: MessageSquare, label: 'Mensagens' },
      ],
    },
    {
      section: 'Ajuda e Suporte',
      items: [
        { href: '/assistencia-ia', icon: Bot, label: 'Assistência com IA' },
        { href: '/perguntas-frequentes', icon: HelpCircle, label: 'Perguntas Frequentes' },
        { href: '/termos-e-politicas', icon: FileCheck, label: 'Termos e Políticas' },
      ],
    },
    {
      section: 'Instituições Governamentais',
      items: [
        { href: '/agt', icon: Building, label: 'AGT' },
        { href: '/inapem', icon: Building, label: 'INAPEM' },
      ],
    },
    {
      section: 'Contactos',
      items: [
        { href: '/contactos', icon: Phone, label: 'Contactos' },
      ],
    },
  ]

  if (isMobile) {
    return null // A barra lateral não é renderizada em dispositivos móveis, pois o TopHeader já lida com o menu.
  }

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-full border-r bg-white dark:bg-gray-900 transition-all duration-300 ease-in-out',
          isExpanded ? 'w-64' : 'w-20',
        )}
      >
        <div className="flex h-16 items-center justify-center border-b px-4">
          <Link href="/inicio" className="flex items-center gap-2 font-semibold">
            <Image
              src="/images/Logomarca.jpg"
              alt="OrganizeBiz Logo"
              width={32}
              height={32}
              className="transition-transform duration-300 ease-in-out"
            />
            <span className={cn('text-lg font-bold text-blue-600 dark:text-blue-400', !isExpanded && 'hidden')}>
              OrganizeBiz
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-3">
            <button
              onClick={toggleSidebar}
              className={cn(
                'mb-4 flex w-full items-center justify-center rounded-md p-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
                isExpanded ? 'justify-end' : 'justify-center',
              )}
            >
              {isExpanded ? (
                <ArrowLeft className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              ) : (
                <LayoutDashboard className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              )}
              <span className="sr-only">{isExpanded ? 'Recolher' : 'Expandir'}</span>
            </button>
          </div>
          {navItems.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-4">
              <h3
                className={cn(
                  'mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400',
                  !isExpanded && 'hidden',
                )}
              >
                {section.section}
              </h3>
              <ul className="space-y-1">
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                            pathname === item.href
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                              : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                            isExpanded ? 'gap-3' : 'justify-center',
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                          <span className={cn(!isExpanded && 'hidden')}>{item.label}</span>
                          <span className="sr-only">{item.label}</span>
                        </Link>
                      </TooltipTrigger>
                      {!isExpanded && <TooltipContent side="right">{item.label}</TooltipContent>}
                    </Tooltip>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </TooltipProvider>
  )
}
