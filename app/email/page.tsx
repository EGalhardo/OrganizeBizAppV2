"use client"

import { Mail, MapPin, Phone, Clock, Send, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { ProtectedRoute } from "@/components/auth-guard"

export default function EmailPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <TopHeader title="Contactos" />

        <div className="flex">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block">
            <Sidebar activeTab="configuracao" />
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-6xl mx-auto">
            {/* Header Section */}
            <div className="text-center mb-8 md:mb-12">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">Entre em Contacto</h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                {/* Text removed as requested */}
              </p>
            </div>

            {/* Map Section */}
            <div className="mb-8 md:mb-12">
              <Card className="overflow-hidden shadow-2xl border-0">
                <CardContent className="p-0">
                  <div className="relative h-80 md:h-96 lg:h-[500px] bg-gradient-to-r from-blue-400 to-blue-600">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3942.4234567890123!2d13.234567890123456!3d-8.838888888888889!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f1234567890a%3A0x1234567890abcdef!2sR.%20Cmte.%20Stona%2084%2C%20Luanda%2C%20Angola!5e0!3m2!1sen!2sus!4v1642678901234!5m2!1sen!2sus"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0"
                    />
                    {/* Removed "Luanda" container as requested */}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Information Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              {/* Contact Details */}
              <Card className="shadow-xl border-0 bg-white transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
                <CardContent className="p-6 md:p-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Escritório Principal</h2>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-900 font-medium">Endereço</p>
                        <p className="text-gray-600">R. Cmte. Stona 84, Luanda, Angola</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Phone className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-900 font-medium">Telefone</p>
                        <p className="text-gray-600">+244 951 006 421</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <MessageCircle className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-900 font-medium">WhatsApp</p>
                        <a
                          href="https://wa.me/244951006421"
                          className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
                        >
                          +244 951 006 421
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Mail className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-900 font-medium">Email</p>
                        <a
                          href="mailto:support@gmail.com"
                          className="text-blue-600 hover:text-blue-800 transition-colors duration-200"
                        >
                          support@gmail.com
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <Clock className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-gray-900 font-medium">Horário de Funcionamento</p>
                        <p className="text-gray-600">Segunda - Sexta: 8:00 - 17:00</p>
                        <p className="text-gray-600">Sábado: 9:00 - 13:00</p>
                      </div>
                    </div>
                  </div>

                  <Button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white">
                    <Send className="h-4 w-4 mr-2" />
                    Enviar Email
                  </Button>
                </CardContent>
              </Card>

              {/* More Info Section */}
              <Card className="shadow-xl border-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
                <CardContent className="p-6 md:p-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-6">Mais Informações</h2>

                  <p className="text-blue-100 leading-relaxed mb-6">
                    Simplifique a gestão do seu negócio com o OrganizeBiz.Controle vendas, despesas, transferências,
                    tarefas e relatórios em um só lugar — tudo com praticidade e eficiência.
                  </p>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                      <p className="text-blue-100">
                        Suporte técnico dedicadoConte com ajuda especializada sempre que precisar.
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                      <p className="text-blue-100">
                        Atendimento personalizadoAdaptado à realidade e ritmo da sua empresa.
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                      <p className="text-blue-100">
                        Respostas rápidas e eficazesFoco na solução para que você não perca tempo.
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full mt-6 bg-transparent border-blue-200 text-white hover:bg-blue-400 hover:border-blue-300"
                  >
                    Saiba Mais
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Quick Contact Section */}
            <div className="mt-8 md:mt-12">
              <Card className="shadow-xl border-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                <CardContent className="p-6 md:p-8 text-center">
                  <h3 className="text-xl md:text-2xl font-bold mb-4">Precisa de Ajuda Imediata?</h3>
                  <p className="text-indigo-100 mb-6 max-w-2xl mx-auto">
                    Nossa equipe está pronta para ajudar você. Entre em contato conosco através do email ou telefone
                    para suporte imediato.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Button
                      variant="outline"
                      className="bg-transparent border-white text-white hover:bg-white hover:text-indigo-600"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      support@gmail.com
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-transparent border-white text-white hover:bg-white hover:text-indigo-600"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      +244 951 006 421
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden">
          <BottomNav activeTab="" />
        </div>
      </div>
    </ProtectedRoute>
  )
}
