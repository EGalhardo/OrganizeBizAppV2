import { Home, BarChart3, FileText, Target } from "lucide-react"
import Link from "next/link"

interface SidebarProps {
  activeTab?: string
}

export function Sidebar({ activeTab }: SidebarProps) {
  const tabs = [
    { id: "inicio", label: "Início", icon: Home, href: "/inicio" }, // Alterado de "/" para "/inicio"
    { id: "analise", label: "Análise", icon: BarChart3, href: "/analise" },
    { id: "relatorio", label: "Relatórios", icon: FileText, href: "/relatorio" },
    { id: "metas", label: "Metas", icon: Target, href: "/metas" },
    // Removed "Total Ganho" from the sidebar
    // { id: "total-ganho", label: "Total Ganho", icon: DollarSign, href: "/total-ganho" },
  ]

  return (
    <aside className="hidden sm:flex w-64 md:w-64 lg:w-72 xl:w-72 bg-white border-r sticky top-16 h-[calc(100vh-4rem)] flex-col">
      <div className="p-6 border-b hover:bg-gray-50 transition-colors duration-200">
        <h2 className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors duration-200">
          OrganizeBiz
        </h2>
        <p className="text-sm text-gray-500 mt-1">Gestão Financeira</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <li key={tab.id}>
                <Link
                  href={tab.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-md text-base sm:text-sm ${
                    isActive
                      ? "bg-blue-50 text-blue-600 border border-blue-200 shadow-sm"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${isActive ? "scale-125" : ""}`}
                  />
                  <span className="font-medium whitespace-nowrap">{tab.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4 border-t mt-auto">
        <div className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 hover:scale-105 rounded-lg transition-all duration-200 cursor-pointer w-full">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium">U</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">Usuário</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
