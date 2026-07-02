import { ProtectedRoute } from "@/components/auth-guard"

export default function Page() {
  return (
    <ProtectedRoute>
      <main className="p-6">
        <h1 className="text-2xl font-semibold mb-4">Página de Agendamento de Tarefa</h1>
        <div className="bg-white rounded-2xl shadow-md p-4 text-gray-700">
          {/* Conteúdo da Página de Agendamento de Tarefa */}
          <p>Esta é a página de agendamento de tarefa do Organize Biz.</p>
        </div>
      </main>
    </ProtectedRoute>
  )
}
