
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Plus, 
  Search, 
  MoreVertical,
  Trash2,
  CheckCircle2,
  Clock,
  Wrench,
  UserPlus,
  User,
  Receipt,
  CreditCard,
  Layers,
  Banknote,
  AlertCircle
} from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"

const INITIAL_ROOMS = [
  { id: 1, number: "101", type: "Estándar", status: "Disponible", guest: null, price: 85, checkInDate: null },
  { id: 2, number: "102", type: "Estándar", status: "Ocupada", guest: "Marco Polo", price: 85, checkInDate: "2024-03-12" },
  { id: 3, number: "103", type: "Estándar", status: "Limpieza", guest: null, price: 85, checkInDate: null },
  { id: 4, number: "201", type: "Deluxe", status: "Disponible", guest: null, price: 120, checkInDate: null },
  { id: 5, number: "202", type: "Deluxe", status: "Ocupada", guest: "Ana Frank", price: 120, checkInDate: "2024-03-10" },
  { id: 6, number: "203", type: "Deluxe", status: "Mantenimiento", guest: null, price: 120, checkInDate: null },
  { id: 7, number: "301", type: "Suite", status: "Ocupada", guest: "Leonardo Da Vinci", price: 250, checkInDate: "2024-03-14" },
  { id: 8, number: "302", type: "Suite", status: "Disponible", guest: null, price: 250, checkInDate: null },
  { id: 9, number: "401", type: "Estándar", status: "Disponible", guest: null, price: 85, checkInDate: null },
  { id: 10, number: "402", type: "Deluxe", status: "Disponible", guest: null, price: 120, checkInDate: null },
  { id: 11, number: "403", type: "Suite", status: "Limpieza", guest: null, price: 250, checkInDate: null },
  { id: 12, number: "404", type: "Estándar", status: "Ocupada", guest: "Marie Curie", price: 85, checkInDate: "2024-03-13" },
]

const MOCK_GUESTS = [
  "Robert Smith",
  "Marie Curie",
  "Albert Einstein",
  "Galileo Galilei",
  "Isaac Newton",
]

export default function RoomsPage() {
  const { toast } = useToast()
  const [roomData, setRoomData] = useState(INITIAL_ROOMS)
  const [filter, setFilter] = useState("Todas")
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isCheckInOpen, setIsCheckInOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  
  const [newRoom, setNewRoom] = useState({ number: "", type: "Estándar", price: "" })
  const [selectedRoom, setSelectedRoom] = useState<any>(null)
  const [guestSearch, setGuestSearch] = useState("")
  const [isNewGuest, setIsNewGuest] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("Tarjeta")
  const [shouldBillAtCheckin, setShouldBillAtCheckin] = useState(false)
  const [checkinAmount, setCheckinAmount] = useState("")
  
  // Mixed Payment Breakdown
  const [mixedBreakdown, setMixedBreakdown] = useState({
    efectivo: "",
    tarjeta: "",
    transferencia: ""
  })

  const statusColors = {
    Disponible: "bg-emerald-500",
    Ocupada: "bg-primary",
    Limpieza: "bg-amber-500",
    Mantenimiento: "bg-destructive",
  }

  const handleAddRoom = () => {
    if (!newRoom.number || !newRoom.price) {
      toast({ title: "Error", description: "Completa los campos requeridos.", variant: "destructive" })
      return
    }
    const roomToAdd = {
      id: Math.max(...roomData.map(r => r.id), 0) + 1,
      number: newRoom.number,
      type: newRoom.type,
      status: "Disponible",
      guest: null,
      price: parseFloat(newRoom.price),
      checkInDate: null
    }
    setRoomData([...roomData, roomToAdd])
    setIsAddDialogOpen(false)
    setNewRoom({ number: "", type: "Estándar", price: "" })
    toast({ title: "Habitación añadida", description: `Habitación #${newRoom.number} creada.` })
  }

  const handleCheckIn = () => {
    if (!guestSearch.trim()) {
      toast({ title: "Atención", description: "Selecciona un huésped.", variant: "destructive" })
      return
    }

    if (shouldBillAtCheckin && paymentMethod === "Pago Mixto") {
      const target = parseFloat(checkinAmount) || selectedRoom.price
      const sum = (parseFloat(mixedBreakdown.efectivo) || 0) + 
                  (parseFloat(mixedBreakdown.tarjeta) || 0) + 
                  (parseFloat(mixedBreakdown.transferencia) || 0)
      if (Math.abs(sum - target) > 0.01) {
        toast({ title: "Monto Incorrecto", description: "La suma de los pagos mixtos debe coincidir con el total.", variant: "destructive" })
        return
      }
    }

    setRoomData(prev => prev.map(room => 
      room.id === selectedRoom?.id ? { 
        ...room, 
        status: "Ocupada", 
        guest: guestSearch,
        checkInDate: new Date().toISOString().split('T')[0]
      } : room
    ))
    
    if (shouldBillAtCheckin) {
      toast({ 
        title: "Check-in y Facturación", 
        description: `Asignada a ${guestSearch} y factura generada por C$${checkinAmount || selectedRoom.price} via ${paymentMethod}.` 
      })
    } else {
      toast({ title: "Check-in exitoso", description: `Asignada a ${guestSearch}.` })
    }
    
    setIsCheckInOpen(false)
    setShouldBillAtCheckin(false)
    setCheckinAmount("")
    setMixedBreakdown({ efectivo: "", tarjeta: "", transferencia: "" })
  }

  const calculateNights = (date: string | null) => {
    if (!date) return 1
    const checkIn = new Date(date)
    const today = new Date()
    const diff = Math.ceil(Math.abs(today.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
    return diff || 1
  }

  const getCheckoutTotal = () => {
    const subtotal = calculateNights(selectedRoom?.checkInDate) * (selectedRoom?.price || 0)
    return subtotal * 1.15
  }

  const handleFinalizeCheckout = () => {
    if (paymentMethod === "Pago Mixto") {
      const target = getCheckoutTotal()
      const sum = (parseFloat(mixedBreakdown.efectivo) || 0) + 
                  (parseFloat(mixedBreakdown.tarjeta) || 0) + 
                  (parseFloat(mixedBreakdown.transferencia) || 0)
      if (Math.abs(sum - target) > 0.01) {
        toast({ title: "Monto Incorrecto", description: "La suma de los pagos mixtos debe coincidir con el total.", variant: "destructive" })
        return
      }
    }

    setRoomData(prev => prev.map(room => 
      room.id === selectedRoom?.id ? { 
        ...room, 
        status: "Limpieza", 
        guest: null,
        checkInDate: null
      } : room
    ))
    setIsCheckoutOpen(false)
    toast({ 
      title: "Factura Generada", 
      description: `Pago procesado y habitación enviada a limpieza.` 
    })
    setMixedBreakdown({ efectivo: "", tarjeta: "", transferencia: "" })
  }

  const deleteRoom = (id: number) => {
    setRoomData(prev => prev.filter(room => room.id !== id))
    toast({ title: "Eliminada", description: "Habitación borrada.", variant: "destructive" })
  }

  const filteredGuests = MOCK_GUESTS.filter(g => g.toLowerCase().includes(guestSearch.toLowerCase()))

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Gestión de Habitaciones</h1>
          </div>
          <Button size="sm" className="bg-accent hover:bg-accent/90" onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Añadir Habitación
          </Button>
        </header>

        <main className="p-4 md:p-6 space-y-6 w-full max-w-full overflow-hidden">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center w-full">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por número o huésped..." className="pl-9 bg-white border-none shadow-sm" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
              {["Todas", "Disponible", "Ocupada", "Limpieza", "Mantenimiento"].map((f) => (
                <Button 
                  key={f} 
                  variant={filter === f ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="rounded-full px-4 shrink-0 h-8"
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 w-full">
            {roomData.filter(room => filter === "Todas" || room.status === filter).map((room) => (
              <Card key={room.id} className="border-none shadow-sm hover:shadow-md transition-shadow bg-white group h-full flex flex-col overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 px-4 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">#{room.number}</span>
                    <Badge variant="outline" className="text-[10px] font-normal uppercase tracking-wider px-1.5 h-5">
                      {room.type}
                    </Badge>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => {
                        setRoomData(prev => prev.map(r => r.id === room.id ? {...r, status: "Disponible", guest: null, checkInDate: null} : r))
                      }}>
                        <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Marcar Disponible</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setRoomData(prev => prev.map(r => r.id === room.id ? {...r, status: "Limpieza"} : r))
                      }}>
                        <Clock className="mr-2 h-4 w-4 text-amber-500" />
                        <span>Marcar Limpieza</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setRoomData(prev => prev.map(r => r.id === room.id ? {...r, status: "Mantenimiento"} : r))
                      }}>
                        <Wrench className="mr-2 h-4 w-4 text-destructive" />
                        <span>Mantenimiento</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => deleteRoom(room.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Eliminar</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col gap-4 px-4 pb-4 pt-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-2.5 w-2.5 rounded-full ${statusColors[room.status as keyof typeof statusColors]} mr-2`} />
                      <span className="text-sm font-medium">{room.status}</span>
                    </div>
                    <span className="text-sm font-bold text-primary">C${room.price}/n</span>
                  </div>

                  <div className="p-3 rounded-lg bg-secondary/30 min-h-[56px] flex flex-col justify-center border border-secondary/50">
                    {room.guest ? (
                      <>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-0.5">Huésped</p>
                        <p className="text-sm font-semibold text-foreground truncate">{room.guest}</p>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">Disponible</p>
                    )}
                  </div>

                  <div className="mt-auto pt-2 grid grid-cols-2 gap-2">
                    {room.status === "Disponible" ? (
                      <Button size="sm" className="w-full bg-primary col-span-2 h-8" onClick={() => { setSelectedRoom(room); setGuestSearch(""); setIsCheckInOpen(true); setPaymentMethod("Tarjeta"); }}>
                        Asignar / Check-in
                      </Button>
                    ) : room.status === "Ocupada" ? (
                      <>
                        <Button size="sm" variant="outline" className="w-full text-xs px-1 h-8" onClick={() => { setSelectedRoom(room); setIsCheckoutOpen(true); setPaymentMethod("Tarjeta"); }}>
                          Check-out
                        </Button>
                        <Button size="sm" variant="ghost" className="w-full text-xs px-1 h-8">
                          Servicios
                        </Button>
                      </>
                    ) : room.status === "Limpieza" ? (
                      <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-600 col-span-2 h-8" onClick={() => {
                        setRoomData(prev => prev.map(r => r.id === room.id ? {...r, status: "Disponible"} : r))
                      }}>
                        Listo
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="w-full col-span-2 h-8">Detalles</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>

        {/* DIALOGS */}

        {/* Añadir Habitación */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Añadir Nueva Habitación</DialogTitle>
              <DialogDescription>Introduce los detalles físicos y el precio por noche.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="number" className="text-right">Número</Label>
                <Input id="number" value={newRoom.number} onChange={(e) => setNewRoom({...newRoom, number: e.target.value})} placeholder="Ej. 101" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">Tipo</Label>
                <Select value={newRoom.type} onValueChange={(val) => setNewRoom({...newRoom, type: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Estándar">Estándar</SelectItem>
                    <SelectItem value="Deluxe">Deluxe</SelectItem>
                    <SelectItem value="Suite">Suite</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">Precio</Label>
                <div className="col-span-3 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">C$</span>
                  <Input id="price" type="number" value={newRoom.price} onChange={(e) => setNewRoom({...newRoom, price: e.target.value})} placeholder="85.00" className="pl-9" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleAddRoom} className="bg-accent">Guardar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Check-in con opción de facturación y Pago Mixto */}
        <Dialog open={isCheckInOpen} onOpenChange={setIsCheckInOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Check-in y Asignación
              </DialogTitle>
              <DialogDescription>Habitación #{selectedRoom?.number}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <Label>Nombre del Huésped</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Escribe para buscar o crear..." className="pl-9" value={guestSearch} onChange={(e) => setGuestSearch(e.target.value)} />
                </div>
              </div>

              {guestSearch && !isNewGuest && (
                <div className="max-h-[120px] overflow-y-auto border rounded-md p-1 space-y-1 bg-muted/20">
                  {filteredGuests.length > 0 ? (
                    filteredGuests.map((guest, i) => (
                      <Button key={i} variant="ghost" className="w-full justify-start font-normal text-sm h-8" onClick={() => { setGuestSearch(guest); setIsNewGuest(false); }}>
                        <User className="h-3 w-3 mr-2 opacity-50" />
                        {guest}
                      </Button>
                    ))
                  ) : (
                    <div className="p-2 text-xs text-muted-foreground flex flex-col items-center gap-2">
                      <p>Sin coincidencias.</p>
                      <Button size="sm" variant="secondary" className="w-full text-[10px]" onClick={() => setIsNewGuest(true)}>
                        <UserPlus className="h-3 w-3 mr-1" /> Registrar Nuevo
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="bill-checkin" 
                    checked={shouldBillAtCheckin} 
                    onCheckedChange={(checked) => setShouldBillAtCheckin(!!checked)} 
                  />
                  <Label htmlFor="bill-checkin" className="cursor-pointer">¿Desea facturar ahora? (Pago por adelantado)</Label>
                </div>

                {shouldBillAtCheckin && (
                  <div className="space-y-4 p-4 rounded-lg bg-secondary/10 border border-secondary/20 animate-in fade-in slide-in-from-top-2">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label className="text-right">Monto C$</Label>
                      <Input 
                        type="number" 
                        placeholder={selectedRoom?.price.toString()} 
                        className="col-span-3"
                        value={checkinAmount}
                        onChange={(e) => setCheckinAmount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label>Método de Pago</Label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {["Efectivo", "Tarjeta", "Transferencia", "Pago Mixto"].map((m) => (
                          <Button 
                            key={m}
                            variant={paymentMethod === m ? "default" : "outline"} 
                            size="sm" 
                            className="text-[10px] h-8"
                            onClick={() => setPaymentMethod(m)}
                          >
                            {m === "Efectivo" && <Banknote className="h-3 w-3 mr-1" />}
                            {m === "Tarjeta" && <CreditCard className="h-3 w-3 mr-1" />}
                            {m === "Transferencia" && <Receipt className="h-3 w-3 mr-1" />}
                            {m === "Pago Mixto" && <Layers className="h-3 w-3 mr-1" />}
                            {m}
                          </Button>
                        ))}
                      </div>

                      {paymentMethod === "Pago Mixto" && (
                        <div className="mt-4 p-4 bg-white rounded-lg border border-dashed space-y-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <Layers className="h-3 w-3" /> Desglose de Cuentas
                          </p>
                          <div className="grid gap-3">
                            <div className="grid grid-cols-3 items-center gap-2">
                              <Label className="text-xs">Efectivo</Label>
                              <Input 
                                type="number" 
                                className="col-span-2 h-8 text-xs" 
                                value={mixedBreakdown.efectivo}
                                onChange={(e) => setMixedBreakdown({...mixedBreakdown, efectivo: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-2">
                              <Label className="text-xs">Tarjeta</Label>
                              <Input 
                                type="number" 
                                className="col-span-2 h-8 text-xs" 
                                value={mixedBreakdown.tarjeta}
                                onChange={(e) => setMixedBreakdown({...mixedBreakdown, tarjeta: e.target.value})}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-2">
                              <Label className="text-xs">Transferencia</Label>
                              <Input 
                                type="number" 
                                className="col-span-2 h-8 text-xs" 
                                value={mixedBreakdown.transferencia}
                                onChange={(e) => setMixedBreakdown({...mixedBreakdown, transferencia: e.target.value})}
                              />
                            </div>
                          </div>
                          <div className="pt-2 border-t flex justify-between items-center">
                            <span className="text-xs text-muted-foreground">Total Desglosado:</span>
                            <span className="text-sm font-bold">
                              C${((parseFloat(mixedBreakdown.efectivo) || 0) + 
                                 (parseFloat(mixedBreakdown.tarjeta) || 0) + 
                                 (parseFloat(mixedBreakdown.transferencia) || 0)).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCheckInOpen(false)}>Cancelar</Button>
              <Button onClick={handleCheckIn} className="bg-primary">Confirmar Check-in</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Check-out & Facturación Final con Pago Mixto */}
        <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                Checkout y Facturación
              </DialogTitle>
              <DialogDescription>Liquidación de estancia para #{selectedRoom?.number}</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6">
              <div className="bg-secondary/20 p-4 rounded-lg space-y-2 border border-secondary/30">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Huésped:</span>
                  <span className="font-bold">{selectedRoom?.guest}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Habitación:</span>
                  <span>{selectedRoom?.number} ({selectedRoom?.type})</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ingreso:</span>
                  <span>{selectedRoom?.checkInDate || "No registrada"}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Noches Estancia ({calculateNights(selectedRoom?.checkInDate)})</span>
                  <span>C${(calculateNights(selectedRoom?.checkInDate) * (selectedRoom?.price || 0)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Impuestos (15%)</span>
                  <span>C${(calculateNights(selectedRoom?.checkInDate) * (selectedRoom?.price || 0) * 0.15).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t">
                  <span className="font-bold text-lg">Total a Pagar</span>
                  <span className="text-2xl font-bold text-primary">
                    C${getCheckoutTotal().toFixed(2)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Método de Pago</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Button 
                    variant={paymentMethod === "Efectivo" ? "default" : "outline"} 
                    size="sm" 
                    className="flex flex-col h-auto py-2 gap-1"
                    onClick={() => setPaymentMethod("Efectivo")}
                  >
                    <Banknote className="h-4 w-4" />
                    <span className="text-[10px]">Efectivo</span>
                  </Button>
                  <Button 
                    variant={paymentMethod === "Tarjeta" ? "default" : "outline"} 
                    size="sm" 
                    className="flex flex-col h-auto py-2 gap-1"
                    onClick={() => setPaymentMethod("Tarjeta")}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span className="text-[10px]">Tarjeta</span>
                  </Button>
                  <Button 
                    variant={paymentMethod === "Transferencia" ? "default" : "outline"} 
                    size="sm" 
                    className="flex flex-col h-auto py-2 gap-1"
                    onClick={() => setPaymentMethod("Transferencia")}
                  >
                    <Receipt className="h-4 w-4" />
                    <span className="text-[10px]">Transfer</span>
                  </Button>
                  <Button 
                    variant={paymentMethod === "Pago Mixto" ? "default" : "outline"} 
                    size="sm" 
                    className="flex flex-col h-auto py-2 gap-1"
                    onClick={() => setPaymentMethod("Pago Mixto")}
                  >
                    <Layers className="h-4 w-4" />
                    <span className="text-[10px]">Mixto</span>
                  </Button>
                </div>

                {paymentMethod === "Pago Mixto" && (
                  <div className="p-4 rounded-lg border bg-muted/30 space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-primary">
                      <Layers className="h-4 w-4" />
                      Cuentas de Destino
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Efectivo</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-9 text-sm" 
                          value={mixedBreakdown.efectivo}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, efectivo: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Tarjeta</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-9 text-sm" 
                          value={mixedBreakdown.tarjeta}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, tarjeta: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Transferencia</Label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-9 text-sm" 
                          value={mixedBreakdown.transferencia}
                          onChange={(e) => setMixedBreakdown({...mixedBreakdown, transferencia: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    {Math.abs(((parseFloat(mixedBreakdown.efectivo) || 0) + (parseFloat(mixedBreakdown.tarjeta) || 0) + (parseFloat(mixedBreakdown.transferencia) || 0)) - getCheckoutTotal()) > 0.01 && (
                      <div className="flex items-center gap-2 text-destructive text-[11px] font-medium bg-destructive/10 p-2 rounded">
                        <AlertCircle className="h-3 w-3" />
                        La suma debe ser exactamente C${getCheckoutTotal().toFixed(2)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCheckoutOpen(false)}>Cancelar</Button>
              <Button onClick={handleFinalizeCheckout} className="bg-emerald-600 hover:bg-emerald-700">
                Finalizar y Facturar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </div>
  )
}
