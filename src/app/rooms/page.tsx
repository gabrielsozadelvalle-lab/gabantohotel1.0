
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

// Firebase Imports
import { collection, doc } from 'firebase/firestore';
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase, 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase';

const MOCK_GUESTS = [
  "Robert Smith",
  "Marie Curie",
  "Albert Einstein",
  "Galileo Galilei",
  "Isaac Newton",
]

export default function RoomsPage() {
  const { toast } = useToast()
  const firestore = useFirestore();

  // Suscribirse a la colección de habitaciones en Firestore
  const roomsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'rooms');
  }, [firestore]);
  
  const { data: roomsFromDb, isLoading } = useCollection(roomsQuery);
  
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
  
  const [mixedBreakdown, setMixedBreakdown] = useState({
    efectivo: "",
    tarjeta: "",
    transferencia: ""
  })

  // Usar datos de la base de datos o lista vacía
  const roomData = roomsFromDb || [];

  const formatCurrency = (val: number) => {
    return val.toLocaleString('es-NI', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const statusColors = {
    Disponible: "bg-emerald-500",
    Ocupada: "bg-primary",
    Limpieza: "bg-amber-500",
    Mantenimiento: "bg-destructive",
  }

  const handleAddRoom = () => {
    if (!newRoom.number || !newRoom.price || !firestore) {
      toast({ title: "Error", description: "Completa los campos requeridos.", variant: "destructive" })
      return
    }

    const roomId = crypto.randomUUID();
    
    addDocumentNonBlocking(collection(firestore, 'rooms'), {
      id: roomId,
      roomNumber: newRoom.number,
      roomTypeId: newRoom.type,
      currentStatus: "Disponible",
      guest: null,
      price: parseFloat(newRoom.price),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddDialogOpen(false)
    setNewRoom({ number: "", type: "Estándar", price: "" })
    toast({ title: "Habitación añadida", description: `Habitación #${newRoom.number} creada.` })
  }

  const handleCheckIn = () => {
    if (!guestSearch.trim() || !firestore || !selectedRoom) {
      toast({ title: "Atención", description: "Selecciona un huésped.", variant: "destructive" })
      return
    }

    const roomRef = doc(firestore, 'rooms', selectedRoom.id);
    updateDocumentNonBlocking(roomRef, {
      currentStatus: "Ocupada",
      guest: guestSearch,
      checkInDate: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString()
    });
    
    toast({ title: "Check-in exitoso", description: `Asignada a ${guestSearch}.` })
    
    setIsCheckInOpen(false)
    setShouldBillAtCheckin(false)
  }

  const handleStatusUpdate = (roomId: string, newStatus: string) => {
    if (!firestore) return;
    const roomRef = doc(firestore, 'rooms', roomId);
    updateDocumentNonBlocking(roomRef, {
      currentStatus: newStatus,
      updatedAt: new Date().toISOString()
    });
  }

  const handleFinalizeCheckout = () => {
    if (!firestore || !selectedRoom) return;
    
    const roomRef = doc(firestore, 'rooms', selectedRoom.id);
    updateDocumentNonBlocking(roomRef, {
      currentStatus: "Limpieza",
      guest: null,
      checkInDate: null,
      updatedAt: new Date().toISOString()
    });

    setIsCheckoutOpen(false)
    toast({ title: "Factura Generada", description: `Pago procesado y habitación enviada a limpieza.` })
  }

  const deleteRoom = (id: string) => {
    if (!firestore) return;
    const roomRef = doc(firestore, 'rooms', id);
    deleteDocumentNonBlocking(roomRef);
    toast({ title: "Eliminada", description: "Habitación borrada.", variant: "destructive" })
  }

  const filteredRooms = roomData.filter(room => filter === "Todas" || room.currentStatus === filter);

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

          {isLoading ? (
            <div className="w-full h-64 flex items-center justify-center text-muted-foreground">
              Cargando habitaciones...
            </div>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 w-full">
              {filteredRooms.map((room) => (
                <Card key={room.id} className="border-none shadow-sm hover:shadow-md transition-shadow bg-white group h-full flex flex-col overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 px-4 pt-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">#{room.roomNumber}</span>
                      <Badge variant="outline" className="text-[10px] font-normal uppercase tracking-wider px-1.5 h-5">
                        {room.roomTypeId}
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
                        <DropdownMenuItem onClick={() => handleStatusUpdate(room.id, "Disponible")}>
                          <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" />
                          <span>Marcar Disponible</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(room.id, "Limpieza")}>
                          <Clock className="mr-2 h-4 w-4 text-amber-500" />
                          <span>Marcar Limpieza</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusUpdate(room.id, "Mantenimiento")}>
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
                        <div className={`h-2.5 w-2.5 rounded-full ${statusColors[room.currentStatus as keyof typeof statusColors]} mr-2`} />
                        <span className="text-sm font-medium">{room.currentStatus}</span>
                      </div>
                      <span className="text-sm font-bold text-primary">C$ {formatCurrency(room.price || 0)}/n</span>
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
                      {room.currentStatus === "Disponible" ? (
                        <Button size="sm" className="w-full bg-primary col-span-2 h-8" onClick={() => { setSelectedRoom(room); setGuestSearch(""); setIsCheckInOpen(true); }}>
                          Asignar / Check-in
                        </Button>
                      ) : room.currentStatus === "Ocupada" ? (
                        <>
                          <Button size="sm" variant="outline" className="w-full text-xs px-1 h-8" onClick={() => { setSelectedRoom(room); setIsCheckoutOpen(true); }}>
                            Check-out
                          </Button>
                          <Button size="sm" variant="ghost" className="w-full text-xs px-1 h-8">
                            Servicios
                          </Button>
                        </>
                      ) : room.currentStatus === "Limpieza" ? (
                        <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-600 col-span-2 h-8" onClick={() => handleStatusUpdate(room.id, "Disponible")}>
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
          )}
        </main>

        {/* Diálogos se mantienen igual pero conectados a funciones de Firebase */}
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

        {/* Check-in Dialog */}
        <Dialog open={isCheckInOpen} onOpenChange={setIsCheckInOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Check-in y Asignación
              </DialogTitle>
              <DialogDescription>Habitación #{selectedRoom?.roomNumber}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <Label>Nombre del Huésped</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Escribe para buscar o crear..." className="pl-9" value={guestSearch} onChange={(e) => setGuestSearch(e.target.value)} />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="bill-checkin" checked={shouldBillAtCheckin} onCheckedChange={(checked) => setShouldBillAtCheckin(!!checked)} />
                <Label htmlFor="bill-checkin" className="cursor-pointer">¿Desea facturar ahora? (Pago por adelantado)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCheckInOpen(false)}>Cancelar</Button>
              <Button onClick={handleCheckIn} className="bg-primary">Confirmar Check-in</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Checkout Dialog */}
        <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                Checkout y Facturación
              </DialogTitle>
              <DialogDescription>Liquidación de estancia para #{selectedRoom?.roomNumber}</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6">
              <div className="bg-secondary/20 p-4 rounded-lg space-y-2 border border-secondary/30">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Huésped:</span>
                  <span className="font-bold">{selectedRoom?.guest}</span>
                </div>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t">
                <span className="font-bold text-lg">Total a Pagar</span>
                <span className="text-2xl font-bold text-primary">
                  C$ {formatCurrency(selectedRoom?.price || 0)}
                </span>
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
