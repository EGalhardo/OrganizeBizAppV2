import { ProtectedRoute } from "@/components/auth-guard"

export default function Page() {
  return (
    <ProtectedRoute>
      <main className="p-6">
        <h1 className="text-2xl font-semibold mb-4">Página de Pagamentos</h1>
        <div className="bg-white rounded-2xl shadow-md p-4 text-gray-700">
          {/* Conteúdo da página de Pagamentos */}
          <p>Esta é a página do módulo Pagamentos.</p>
        </div>
      </main>
    </ProtectedRoute>
  )
}
