"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Mail, Clock, PhoneIcon as Whatsapp, Send } from "lucide-react"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { ProtectedRoute } from "@/components/auth-guard"

export default function ContactosPage() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleEmailClick = () => {
    window.location.href = "mailto:support@gmail.com"
  }

  const handlePhoneClick = () => {
    window.location.href = "tel:+244923456789"
  }

  const handleWhatsAppClick = () => {
    window.open("https://wa.me/244923456789", "_blank")
  }

  const handleSaibaMaisClick = () => {
    // Navigate to more information page or show modal
    console.log("Saiba Mais clicked")
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <TopHeader title="Contactos" />
        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar activeTab="" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 lg:pb-6 max-w-6xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Entre em Contacto</h1>
              <p className="text-gray-600 text-lg">Entre em contacto connosco para qualquer questão ou suporte</p>
            </div>

            {/* Location Section */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Localização</h2>
              <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-[#E5E7EB]">
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <MapPin className="h-4 w-4 text-red-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">R. Cmte. Stona 84</p>
                      <p className="text-gray-600">R. Cmte. Stona 84, Luanda</p>
                    </div>
                  </div>
                  <button
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    onClick={() =>
                      window.open("https://maps.google.com/?q=R.+Cmte.+Stona+84,+Luanda,+Angola", "_blank")
                    }
                  >
                    View larger map
                  </button>
                </div>
                <div className="h-96">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.6040000000004!2d13.2345678!3d-8.8392222!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f2b2b2b2b2b2%3A0x1a51f2b2b2b2b2b2!2sR.%20Cmte.%20Stona%2084%2C%20Luanda%2C%20Angola!5e0!3m2!1sen!2sao!4v1700000000000!5m2!1sen!2sao"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Google Maps Location"
                  ></iframe>
                </div>
              </div>
            </div>

            {/* Contact Info and More Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Contact Info */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-[#E5E7EB]">
                <div className="flex items-center gap-3 mb-6">
                  <Phone className="h-6 w-6 text-gray-700" />
                  <h2 className="text-2xl font-bold text-gray-900">Escritório Principal</h2>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Endereço</p>
                      <p className="text-gray-600">R. Cmte. Stona 84, Luanda, Angola</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Telefone</p>
                      <button
                        onClick={handlePhoneClick}
                        className="text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        +244 923 456 789
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Whatsapp className="h-5 w-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">WhatsApp</p>
                      <button
                        onClick={handleWhatsAppClick}
                        className="text-gray-600 hover:text-green-600 transition-colors"
                      >
                        +244 923 456 789
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Email</p>
                      <button
                        onClick={handleEmailClick}
                        className="text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        support@gmail.com
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Horário de Funcionamento</p>
                      <p className="text-gray-600">Segunda - Sexta: 8:00 - 17:00</p>
                      <p className="text-gray-600">Sábado: 9:00 - 13:00</p>
                    </div>
                  </div>
                </div>

                <Button onClick={handleEmailClick} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white">
                  <Send className="h-4 w-4 mr-2" />
                  Enviar Email
                </Button>
              </div>

              {/* More Information */}
              <div className="bg-blue-600 text-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold mb-6">Mais Informações</h2>

                <p className="mb-6 text-blue-50">
                  Simplifique a gestão do seu negócio com o OrganizeBiz. Controle vendas, despesas, transferências,
                  tarefas e relatórios em um só lugar — tudo com praticidade e eficiência.
                </p>

                <ul className="space-y-3 mb-6 text-blue-50">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-200 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Suporte técnico dedicado com ajuda especializada sempre que precisar.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-200 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Atendimento personalizado adaptado à realidade e ritmo da sua empresa.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-200 rounded-full mt-2 flex-shrink-0"></span>
                    <span>Respostas rápidas e eficazes com foco na solução para que você não perca tempo.</span>
                  </li>
                </ul>

                <Button
                  onClick={handleSaibaMaisClick}
                  variant="secondary"
                  className="w-full bg-white text-blue-600 hover:bg-blue-50"
                >
                  Saiba Mais
                </Button>
              </div>
            </div>

            {/* Help Section */}
            <div className="bg-purple-600 text-white rounded-lg shadow-sm p-8 text-center">
              <h2 className="text-3xl font-bold mb-4">Precisa de Ajuda Imediata?</h2>
              <p className="text-purple-100 mb-8 text-lg">
                Nossa equipe está pronta para ajudar você. Entre em contato conosco através do email ou telefone para
                suporte imediato.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  onClick={handleEmailClick}
                  variant="secondary"
                  className="bg-white text-purple-600 hover:bg-purple-50"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  support@gmail.com
                </Button>
                <Button
                  onClick={handlePhoneClick}
                  variant="secondary"
                  className="bg-white text-purple-600 hover:bg-purple-50"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  +244 923 456 789
                </Button>
              </div>
            </div>
          </main>
        </div>

        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
