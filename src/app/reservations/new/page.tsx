
"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon, UserPlus, Search, ArrowLeft, Check, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function NewReservationPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  
  const [guestSearch, setGuestSearch] = useState("")
  const [selectedGuest, setSelectedGuest] = useState<{id: string, name: string} | null>(null)
  const [isNewGuest, setIsNewGuest] = useState(false)
  
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: new Date(),
    to: undefined,
  })

  const [formData, setFormData] = useState({
    roomType: "Estándar",
    adults: "1",
    children: "0",
    notes: ""
  })

  const handleSave = async () => {
    if (!selectedGuest && !isNewGuest) {
      toast({
        title: "Error",
        description: "Por favor selecciona o registra un huésped.",
        variant: "destructive"
      })
      return
    }
    
    if (!dateRange.from || !dateRange.to) {
      toast({
        title: "Error",
        description: "Por favor selecciona un rango de fechas.",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    // Simular guardado de reserva
    setTimeout(() => {
      setLoading(false)
      toast({
        title: "Reserva Creada",
        description: "La reserva ha sido registrada exitosamente.",
      })
      router.push("/reservations")
    }, 1500)
  }

  const calculateNights = () => {
    if (!dateRange.from || !dateRange.to) return 0;
    const diffTime = Math.abs(dateRange.to.getTime() - dateRange.from.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  const nights = calculateNights();
  const pricePerNight = formData.roomType === "Estándar" ? 85 : formData.roomType === "Deluxe" ? 120 : 250;
  const totalCost = nights * pricePerNight;

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <SidebarTrigger />
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-xl font-bold font-headline text-primary">Nuevo Registro de Reserva</h1>
        </header>

        <main className="p-6 md:p-8 space-y-8 w-full">
          <div className="grid gap-8 lg:grid-cols-3 w-full">
            {/* Columna Izquierda: Huésped y Estancia */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-none shadow-sm bg-white">
                <CardHeader>
                  <CardTitle>Información del Huésped</CardTitle>
                  <CardDescription>Busca un cliente existente o registra los datos de uno nuevo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!selectedGuest && !isNewGuest ? (
                    <div className="space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          placeholder="Buscar huésped por nombre, email o ID..." 
                          className="pl-9"
                          value={guestSearch}
                          onChange={(e) => setGuestSearch(e.target.value)}
                        />
                      </div>
                      {guestSearch && (
                        <div className="border rounded-md divide-y max-h-[200px] overflow-y-auto bg-white shadow-sm">
                          {["Elena Rodríguez", "Juan Pérez", "Sofía Martínez", "Carlos Ruiz", "Robert Smith"]
                            .filter(n => n.toLowerCase().includes(guestSearch.toLowerCase()))
                            .map((name, i) => (
                              <div 
                                key={i} 
                                className="p-3 hover:bg-muted/50 cursor-pointer flex justify-between items-center transition-colors"
                                onClick={() => setSelectedGuest({id: `${i+1}`, name})}
                              >
                                <div>
                                  <p className="font-medium">{name}</p>
                                  <p className="text-[10px] text-muted-foreground uppercase">Cliente Registrado</p>
                                </div>
                                <Button variant="ghost" size="sm">Seleccionar</Button>
                              </div>
                            ))}
                          <div 
                            className="p-3 hover:bg-primary/5 cursor-pointer text-primary font-medium flex items-center gap-2 transition-colors border-t"
                            onClick={() => setIsNewGuest(true)}
                          >
                            <UserPlus className="h-4 w-4" />
                            <span>Registrar nuevo cliente: <span className="font-bold">"{guestSearch}"</span></span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                          {(selectedGuest?.name || guestSearch)[0]}
                        </div>
                        <div>
                          <p className="font-bold text-lg">{selectedGuest?.name || guestSearch}</p>
                          <p className="text-xs text-muted-foreground">
                            {isNewGuest ? (
                              <span className="flex items-center text-emerald-600 font-medium">
                                <Check className="h-3 w-3 mr-1" /> Nuevo Registro
                              </span>
                            ) : (
                              `ID de Huésped: ${selectedGuest?.id.padStart(4, '0')}`
                            )}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => {setSelectedGuest(null); setIsNewGuest(false)}}>Cambiar</Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white">
                <CardHeader>
                  <CardTitle>Detalles de la Estancia</CardTitle>
                  <CardDescription>Define las fechas, ocupación y preferencias del cliente.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Rango de Fechas (Check-in / Check-out)</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal h-10",
                            !dateRange.from && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateRange.from ? (
                            dateRange.to ? (
                              <>
                                {format(dateRange.from, "dd MMM yyyy", { locale: es })} -{" "}
                                {format(dateRange.to, "dd MMM yyyy", { locale: es })}
                              </>
                            ) : (
                              format(dateRange.from, "dd MMM yyyy", { locale: es })
                            )
                          ) : (
                            <span>Selecciona las fechas</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={dateRange.from}
                          selected={{from: dateRange.from, to: dateRange.to}}
                          onSelect={(range: any) => setDateRange(range || {from: undefined, to: undefined})}
                          numberOfMonths={2}
                          locale={es}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Categoría de Habitación</Label>
                    <Select value={formData.roomType} onValueChange={(val) => setFormData({...formData, roomType: val})}>
                      <SelectTrigger className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Estándar">Estándar (C$85.00 / noche)</SelectItem>
                        <SelectItem value="Deluxe">Deluxe (C$120.00 / noche)</SelectItem>
                        <SelectItem value="Suite">Suite (C$250.00 / noche)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Número de Adultos</Label>
                      <Input 
                        type="number" 
                        min="1" 
                        value={formData.adults} 
                        onChange={(e) => setFormData({...formData, adults: e.target.value})} 
                        className="h-10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Número de Niños</Label>
                      <Input 
                        type="number" 
                        min="0" 
                        value={formData.children} 
                        onChange={(e) => setFormData({...formData, children: e.target.value})} 
                        className="h-10"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                    <Label>Notas y Observaciones</Label>
                    <Input 
                      placeholder="Ej. Cama extra, llegada tardía, preferencias alimenticias..." 
                      value={formData.notes} 
                      onChange={(e) => setFormData({...formData, notes: e.target.value})} 
                      className="h-10"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Columna Derecha: Resumen de Cobro */}
            <div className="space-y-6">
              <Card className="border-none shadow-sm bg-primary text-primary-foreground overflow-hidden">
                <div className="bg-white/10 p-6">
                  <h3 className="text-lg font-bold">Cotización de Reserva</h3>
                  <p className="text-xs opacity-80 mt-1">Valores estimados en moneda local (C$)</p>
                </div>
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Precio por noche:</span>
                    <span className="font-medium">C${pricePerNight.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Total de noches:</span>
                    <span className="font-medium">{nights}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-80">Huéspedes:</span>
                    <span className="font-medium">{formData.adults} Ad. {formData.children > 0 ? `/ ${formData.children} Niñ.` : ""}</span>
                  </div>
                  
                  <div className="border-t border-white/20 pt-4 mt-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm opacity-80">Total a Pagar</span>
                      <span className="text-3xl font-bold">C${totalCost.toLocaleString('es-NI', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <Button 
                    className="w-full bg-accent text-white hover:bg-accent/90 mt-6 h-12 text-lg font-bold" 
                    onClick={handleSave}
                    disabled={loading}
                  >
                    {loading ? "Registrando..." : "Confirmar Reserva"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />
                    Condiciones del Registro
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-[11px] text-muted-foreground space-y-3 leading-relaxed">
                  <p>• El horario de ingreso (Check-in) es a las 14:00 horas del día seleccionado.</p>
                  <p>• La habitación debe liberarse (Check-out) antes de las 11:00 horas del día de salida.</p>
                  <p>• Esta cotización no incluye cargos por servicios adicionales como restaurante o minibar.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
