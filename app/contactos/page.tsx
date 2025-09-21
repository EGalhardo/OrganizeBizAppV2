"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Mail, Clock, PhoneIcon as Whatsapp, Send } from "lucide-react" // Added Whatsapp and Send icons
import { TopHeader } from "@/components/top-header" // Import TopHeader
import { Sidebar } from "@/components/sidebar" // Import Sidebar
import { BottomNav } from "@/components/bottom-nav" // Import BottomNav
import { useEffect } from "react" // Import useEffect

export default function ContactosPage() {
  useEffect(() => {
    window.scrollTo(0, 0) // Scroll to top on page load
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <TopHeader title="Contactos" /> {/* Set title to "Contactos" */}
      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar activeTab="configuracao" /> {/* Set activeTab for Sidebar */}
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 lg:pb-6 max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Entre em Contacto</h1>
            <p className="text-gray-600">Entre em contacto connosco para qualquer questão ou suporte</p>
          </div>

          {/* Map Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Localização</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-96 rounded-lg overflow-hidden">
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
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Escritório Principal Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Escritório Principal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Endereço</p>
                    <p className="text-gray-600">R. Cmte. Stona 84, Luanda, Angola</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Telefone</p>
                    <p className="text-gray-600">+244 923 456 789</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Whatsapp className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">WhatsApp</p>
                    <p className="text-gray-600">+244 923 456 789</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-gray-600">support@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Horário de Funcionamento</p>
                    <p className="text-gray-600">Segunda - Sexta: 8:00 - 17:00</p>
                    <p className="text-gray-600">Sábado: 9:00 - 13:00</p>
                  </div>
                </div>
                <Button className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Enviar Email
                </Button>
              </CardContent>
            </Card>

            {/* Mais Informações Card */}
            <Card className="bg-blue-600 text-white">
              <CardHeader>
                <CardTitle>Mais Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Simplifique a gestão do seu negócio com o OrganizeBiz. Controle vendas, despesas, transferências,
                  tarefas e relatórios em um só lugar — tudo com praticidade e eficiência.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Suporte técnico dedicado com ajuda especializada sempre que precisar.</li>
                  <li>Atendimento personalizado adaptado à realidade e ritmo da sua empresa.</li>
                  <li>Respostas rápidas e eficazes com foco na solução para que você não perca tempo.</li>
                </ul>
                <Button variant="secondary" className="w-full text-blue-600">
                  Saiba Mais
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Precisa de Ajuda Imediata? Section */}
          <div className="bg-purple-600 text-white p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Precisa de Ajuda Imediata?</h2>
            <p className="mb-6">
              Nossa equipe está pronta para ajudar você. Entre em contato conosco através do email ou telefone para
              suporte imediato.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button variant="secondary" className="text-purple-600">
                <Mail className="h-4 w-4 mr-2" />
                support@gmail.com
              </Button>
              <Button variant="secondary" className="text-purple-600">
                <Phone className="h-4 w-4 mr-2" />
                +244 923 456 789
              </Button>
            </div>
          </div>
        </main>
      </div>
      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden">
        <BottomNav activeTab="" />{" "}
        {/* You might want to set an appropriate activeTab if "Contactos" is part of your mobile nav */}
      </div>
    </div>
  )
}
