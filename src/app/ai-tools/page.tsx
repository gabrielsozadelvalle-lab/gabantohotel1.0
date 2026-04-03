
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Sparkles, Copy, RefreshCw, Send, Check } from "lucide-react"
import { generateGuestMessage } from "@/ai/flows/generate-guest-message"
import { useToast } from "@/hooks/use-toast"

export default function AIToolsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [result, setResult] = useState("")
  
  const [formData, setFormData] = useState({
    guestName: "",
    messageType: "welcome" as "welcome" | "farewell",
    roomType: "Standard",
    stayDurationDays: 3,
  })

  const handleGenerate = async () => {
    if (!formData.guestName) {
      toast({
        title: "Campo requerido",
        description: "Por favor, introduce el nombre del huésped.",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    try {
      const output = await generateGuestMessage({
        guestName: formData.guestName,
        messageType: formData.messageType,
        roomType: formData.roomType,
        stayDurationDays: formData.stayDurationDays,
        servicesUsed: ["wifi", "room service"],
      })
      setResult(output.message)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo generar el mensaje. Inténtalo de nuevo.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({
      title: "Copiado",
      description: "Mensaje copiado al portapapeles."
    })
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <SidebarTrigger />
          <h1 className="text-xl font-bold font-headline text-primary">Herramienta AI</h1>
        </header>

        <main className="p-6 md:p-8 w-full">
          <div className="w-full space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Generador de Mensajes Personalizados</h2>
              <p className="text-muted-foreground">Utiliza nuestra inteligencia artificial para crear bienvenidas cálidas o despedidas memorables para tus huéspedes.</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2 w-full">
              <Card className="border-none shadow-sm bg-white">
                <CardHeader>
                  <CardTitle className="text-lg">Configuración del Mensaje</CardTitle>
                  <CardDescription>Detalles de la estancia para personalizar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="guest-name">Nombre del Huésped</Label>
                    <Input 
                      id="guest-name" 
                      placeholder="Ej. Juan Pérez" 
                      value={formData.guestName}
                      onChange={(e) => setFormData({...formData, guestName: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tipo de Mensaje</Label>
                      <Select 
                        value={formData.messageType} 
                        onValueChange={(val: any) => setFormData({...formData, messageType: val})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="welcome">Bienvenida</SelectItem>
                          <SelectItem value="farewell">Despedida</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo de Habitación</Label>
                      <Select 
                        value={formData.roomType} 
                        onValueChange={(val) => setFormData({...formData, roomType: val})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Standard">Standard</SelectItem>
                          <SelectItem value="Deluxe">Deluxe</SelectItem>
                          <SelectItem value="Suite">Suite</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Duración de Estancia (días)</Label>
                    <Input 
                      type="number" 
                      value={formData.stayDurationDays}
                      onChange={(e) => setFormData({...formData, stayDurationDays: parseInt(e.target.value) || 0})}
                    />
                  </div>

                  <Button 
                    className="w-full bg-accent hover:bg-accent/90 mt-4" 
                    onClick={handleGenerate}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generar Mensaje
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Resultado Generado</CardTitle>
                  {result && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopy}>
                        {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  {result ? (
                    <div className="flex-1 space-y-4">
                      <Textarea 
                        readOnly 
                        className="min-h-[250px] flex-1 resize-none border-none bg-muted/30 focus-visible:ring-0 p-4 italic text-sm leading-relaxed" 
                        value={result}
                      />
                      <Button variant="outline" className="w-full">
                        <Send className="mr-2 h-4 w-4" />
                        Enviar por WhatsApp/Email
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center space-y-4">
                      <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
                        <Sparkles className="h-6 w-6 text-primary opacity-50" />
                      </div>
                      <p className="text-sm">Configura los datos del huésped y haz clic en "Generar Mensaje" para ver la magia.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
