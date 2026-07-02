import { ProtectedRoute } from "@/components/auth-guard"

export default function Page() {
  return (
    <ProtectedRoute>
      <main className="p-6">
        <h1 className="text-2xl font-semibold mb-4">Agendamento de Tarefas</h1>
        <div className="bg-white rounded-2xl shadow-md p-4 text-gray-700">
          <p>Permite ao administrador criar e agendar tarefas para os trabalhadores.</p>
          <ul className="list-disc ml-6">
            <li>Criação de tarefas (título, descrição)</li>
            <li>Agendamento com data de início e fim</li>
            <li>Atribuição a usuários</li>
            <li>Definição de prioridade</li>
            <li>Monitoramento de status (pendente, em progresso, concluída)</li>
          </ul>
        </div>
      </main>
    </ProtectedRoute>
  )
}
