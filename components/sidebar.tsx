'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, Package, Users, DollarSign, Repeat, Settings, BarChart, Target, Wallet, CreditCard, History, UserPlus, Calendar, FileText, MessageSquare, HelpCircle, Briefcase, Mail, Building, Landmark, BookOpen, FileSearch, LinkIcon } from 'lucide-react'

export function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { name: 'Início', href: '/inicio', icon: Home },
    { name: 'Caixa', href: '/caixa', icon: DollarSign },
    { name: 'Estoque', href: '/estoque', icon: Package },
    { name: 'Clientes', href: '/clientes', icon: Users },
    { name: 'Fornecedores', href: '/fornecedores', icon: Briefcase },
    { name: 'Pagamentos', href: '/pagamentos', icon: CreditCard },
    { name: 'Transferências', href: '/transferencias', icon: Repeat },
    { name: 'Orçamentos', href: '/orcamentos', icon: FileText },
    { name: 'Tarefas Agendadas', href: '/tarefas-agendadas', icon: Calendar },
    { name: 'Análise', href: '/analise', icon: BarChart },
    { name: 'Relatório', href: '/relatorio', icon: BookOpen },
    { name: 'Metas', href: '/metas', icon: Target },
    { name: 'Carteira', href: '/carteira', icon: Wallet },
    { name: 'Assinatura', href: '/assinatura', icon: CreditCard },
    { name: 'Indicados', href: '/indicados', icon: UserPlus },
    { name: 'Trabalhadores', href: '/trabalhadores', icon: Briefcase },
    { name: 'Mensagens', href: '/mensagens', icon: MessageSquare },
    { name: 'Assistência IA', href: '/assistencia-ia', icon: HelpCircle },
    { name: 'Guias e Modelos', href: '/guias-e-modelos', icon: BookOpen },
    { name: 'Perguntas Frequentes', href: '/perguntas-frequentes', icon: HelpCircle },
    { name: 'FAQ Tributário', href: '/faq-tributario', icon: Landmark },
    { name: 'Consulta Situação', href: '/consulta-situacao', icon: FileSearch },
    { name: 'Links Diretos', href: '/link-diretos', icon: LinkIcon },
    { name: 'Configuração', href: '/configuracao', icon: Settings },
    { name: 'Contactos', href: '/contactos', icon: Mail },
    { name: 'INAPEM', href: '/inapem', icon: Building },
  ]

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-white dark:bg-gray-900 p-4 overflow-y-auto">
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50',
              pathname === item.href && 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
