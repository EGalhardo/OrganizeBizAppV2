import { Home, BarChart3, FileText, Target } from "lucide-react"
import Link from "next/link"

interface BottomNavProps {
  activeTab?: string
}

export function BottomNav({ activeTab }: BottomNavProps) {
  const tabs = [
    { id: "inicio", label: "Início", icon: Home, href: "/inicio" },
    { id: "analise", label: "Análise", icon: BarChart3, href: "/analise" },
    { id: "relatorio", label: "Relatórios", icon: FileText, href: "/relatorio" },
    { id: "metas", label: "Metas", icon: Target, href: "/metas" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t lg:hidden z-50">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`flex-1 flex flex-col items-center py-2 sm:py-3 px-1 transition-all duration-300 hover:scale-110 hover:bg-gray-50 rounded-lg max-w-[200px] ${
                isActive ? "text-blue-600" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon
                className={`w-5 h-5 sm:w-6 sm:h-6 mb-1 transition-transform duration-300 ${
                  isActive ? "scale-125 animate-pulse" : ""
                }`}
              />
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
