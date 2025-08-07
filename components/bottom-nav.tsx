"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, DollarSign, Package, Users, FileText, Settings } from 'lucide-react'

export function BottomNav() {
  const pathname = usePathname()

  const navItems = [
    { href: "/inicio", icon: Home, label: "Início" },
    { href: "/caixa", icon: DollarSign, label: "Caixa" },
    { href: "/estoque", icon: Package, label: "Estoque" },
    { href: "/clientes", icon: Users, label: "Clientes" },
    { href: "/orcamento", icon: FileText, label: "Orçamento" },
    { href: "/configuracao", icon: Settings, label: "Config." },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t bg-white shadow-lg dark:bg-gray-900 md:hidden">
      {navItems.map((item) => {
        const isActive = pathname === item.href
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 text-xs font-medium transition-colors",
              isActive ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
