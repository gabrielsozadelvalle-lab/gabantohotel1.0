
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Trash2,
  CheckCircle2,
  Clock,
  Wrench,
  UserPlus,
  User
} from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

const INITIAL_ROOMS = [
  { id: 1, number: "101", type: "Estándar", status: "Disponible", guest: null, price: 85 },
  { id: 2, number: "102", type: "Estándar", status: "Ocupada", guest: "Marco Polo", price: 85 },
  { id: 3, number: "103", type: "Estándar", status: "Limpieza", guest: null, price: 85 },
  { id: 4, number: "201", type: "Deluxe", status: "Disponible", guest: null, price: 120 },
  { id: 5, number: "202", type: "Deluxe", status: "Ocupada", guest: "Ana Frank", price: 120 },
  { id: 6, number: "203", type: "Deluxe", status: "Mantenimiento", guest: null, price: 120 },
  { id: 7, number: "301", type: "Suite", status: "Ocupada", guest: "Leonardo Da Vinci", price: 250 },
  { id: 8, number: "302", type: "Suite", status: "Disponible", guest: null, price: 250 },
  { id: 9, number: "401", type: "Estándar", status: "Disponible", guest: null, price: 85 },
  { id: 10, number: "402", type: "Deluxe", status: "Disponible", guest: null, price: 120 },
  { id: 11, number: "403", type: "Suite", status: "Limpieza", guest: null, price: 250 },
  { id: 12, number: "404", type: "Estándar", status: "Ocupada", guest: "Marie Curie", price: 85 },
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
  
  // States for Adding Room
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newRoom, setNewRoom] = useState({ number: "", type: "Estándar", price: "" })

  // States for Check-in (Assigning guest)
  const [isCheckInOpen, setIsCheckInOpen] = useState(false)
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null)
  const [guestSearch, setGuestSearch] = useState("")
  const [isNewGuest, setIsNewGuest] = useState(false)

  const statusColors = {
    Disponible: "bg-emerald-500",
    Ocupada: "bg-primary",
    Limpieza: "bg-amber-500",
    Mantenimiento: "bg-destructive",
  }

  const handleAddRoom = () => {
    if (!newRoom.number || !newRoom.price) {
      toast({
        title: "Error",
        description: "Por favor, completa todos los campos requeridos.",
        variant: "destructive",
      })
      return
    }

    const roomToAdd = {
      id: Math.max(...roomData.map(r => r.id), 0) + 1,
      number: newRoom.number,
      type: newRoom.type,
      status: "Disponible",
      guest: null,
      price: parseFloat(newRoom.price),
    }

    setRoomData([...roomData, roomToAdd])
    setIsAddDialogOpen(false)
    setNewRoom({ number: "", type: "Estándar", price: "" })
    
    toast({
      title: "Habitación añadida",
      description: `La habitación #${newRoom.number} ha sido creada correctamente.`,
    })
  }

  const updateRoomStatus = (id: number, newStatus: string, guestName: string | null = null) => {
    setRoomData(prev => prev.map(room => 
      room.id === id ? { 
        ...room, 
        status: newStatus, 
        guest: newStatus === "Ocupada" ? (guestName || room.guest) : (newStatus === "Disponible" ? null : room.guest) 
      } : room
    ))
    
    if (newStatus !== "Ocupada") {
      toast({
        title: "Estado actualizado",
        description: `Habitación marcada como ${newStatus}.`,
      })
    }
  }

  const handleOpenCheckIn = (roomId: number) => {
    setSelectedRoomId(roomId)
    setGuestSearch("")
    setIsNewGuest(false)
    setIsCheckInOpen(true)
  }

  const handleConfirmCheckIn = () => {
    if (!guestSearch.trim()) {
      toast({
        title: "Atención",
        description: "Debes seleccionar o escribir el nombre del huésped.",
        variant: "destructive"
      })
      return
    }

    if (selectedRoomId) {
      updateRoomStatus(selectedRoomId, "Ocupada", guestSearch)
      setIsCheckInOpen(false)
      toast({
        title: "Check-in exitoso",
        description: `Habitación asignada a ${guestSearch}.`,
      })
    }
  }

  const deleteRoom = (id: number) => {
    setRoomData(prev => prev.filter(room => room.id !== id))
    toast({
      title: "Habitación eliminada",
      description: "El registro ha sido borrado correctamente.",
      variant: "destructive"
    })
  }

  const filteredGuests = MOCK_GUESTS.filter(g => 
    g.toLowerCase().includes(guestSearch.toLowerCase())
  )

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Gestión de Habitaciones</h1>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-accent hover:bg-accent/90">
                <Plus className="h-4 w-4 mr-2" />
                Añadir Habitación
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Añadir Nueva Habitación</DialogTitle>
                <DialogDescription>
                  Introduce los detalles de la nueva habitación para el sistema.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="number" className="text-right">Número</Label>
                  <Input
                    id="number"
                    value={newRoom.number}
                    onChange={(e) => setNewRoom({...newRoom, number: e.target.value})}
                    placeholder="Ej. 101"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">Tipo</Label>
                  <Select 
                    value={newRoom.type} 
                    onValueChange={(val) => setNewRoom({...newRoom, type: val})}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Estándar">Estándar</SelectItem>
                      <SelectItem value="Deluxe">Deluxe</SelectItem>
                      <SelectItem value="Suite">Suite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">Precio/n</Label>
                  <div className="col-span-3 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">C$</span>
                    <Input
                      id="price"
                      type="number"
                      value={newRoom.price}
                      onChange={(e) => setNewRoom({...newRoom, price: e.target.value})}
                      placeholder="85.00"
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
                <Button onClick={handleAddRoom} className="bg-accent">Guardar Habitación</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <main className="p-4 md:p-6 space-y-6 w-full">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por número o huésped..." className="pl-9 bg-white border-none shadow-sm" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
              {["Todas", "Disponible", "Ocupada", "Limpieza", "Mantenimiento"].map((f) => (
                <Button 
                  key={f} 
                  variant={filter === f ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="rounded-full px-4 shrink-0"
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 w-full">
            {roomData.filter(room => filter === "Todas" || room.status === filter).map((room) => (
              <Card key={room.id} className="border-none shadow-sm hover:shadow-md transition-shadow bg-white group h-full flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">#{room.number}</span>
                    <Badge variant="outline" className="text-[10px] font-normal uppercase tracking-wider">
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
                      <DropdownMenuItem onClick={() => updateRoomStatus(room.id, "Disponible")}>
                        <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Marcar Disponible</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateRoomStatus(room.id, "Limpieza")}>
                        <Clock className="mr-2 h-4 w-4 text-amber-500" />
                        <span>Marcar Limpieza</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateRoomStatus(room.id, "Mantenimiento")}>
                        <Wrench className="mr-2 h-4 w-4 text-destructive" />
                        <span>Marcar Mantenimiento</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => deleteRoom(room.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Eliminar Habitación</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-2.5 w-2.5 rounded-full ${statusColors[room.status as keyof typeof statusColors]} mr-2`} />
                      <span className="text-sm font-medium">{room.status}</span>
                    </div>
                    <span className="text-sm font-bold text-primary">C${room.price}/n</span>
                  </div>

                  <div className="p-3 rounded-lg bg-secondary/30 min-h-[56px] flex flex-col justify-center">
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
                      <Button size="sm" className="w-full bg-primary col-span-2" onClick={() => handleOpenCheckIn(room.id)}>Asignar</Button>
                    ) : room.status === "Ocupada" ? (
                      <>
                        <Button size="sm" variant="outline" className="w-full text-xs px-1" onClick={() => updateRoomStatus(room.id, "Limpieza")}>Check-out</Button>
                        <Button size="sm" variant="ghost" className="w-full text-xs px-1">Factura</Button>
                      </>
                    ) : room.status === "Limpieza" ? (
                      <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-600 col-span-2" onClick={() => updateRoomStatus(room.id, "Disponible")}>Listo</Button>
                    ) : (
                      <Button size="sm" variant="outline" className="w-full col-span-2">Detalles</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>

        {/* Check-in Dialog */}
        <Dialog open={isCheckInOpen} onOpenChange={setIsCheckInOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Asignar Huésped
              </DialogTitle>
              <DialogDescription>
                Busca un cliente registrado o introduce el nombre de uno nuevo.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="guest-search">Nombre del Huésped</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="guest-search"
                    placeholder="Escribe para buscar o crear..."
                    className="pl-9"
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                  />
                </div>
              </div>

              {guestSearch && !isNewGuest && (
                <div className="max-h-[150px] overflow-y-auto border rounded-md p-1 space-y-1">
                  {filteredGuests.length > 0 ? (
                    filteredGuests.map((guest, i) => (
                      <Button 
                        key={i} 
                        variant="ghost" 
                        className="w-full justify-start font-normal text-sm h-8"
                        onClick={() => {
                          setGuestSearch(guest)
                          setIsNewGuest(false)
                        }}
                      >
                        <User className="h-3 w-3 mr-2 opacity-50" />
                        {guest}
                      </Button>
                    ))
                  ) : (
                    <div className="p-2 text-xs text-muted-foreground flex flex-col items-center gap-2">
                      <p>No se encontraron coincidencias.</p>
                      <Button size="sm" variant="secondary" className="w-full text-[10px]" onClick={() => setIsNewGuest(true)}>
                        <UserPlus className="h-3 w-3 mr-1" />
                        Registrar como nuevo cliente
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {isNewGuest && (
                <div className="p-3 bg-emerald-50 rounded-md border border-emerald-100 flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Nuevo Cliente</p>
                    <p className="text-sm text-emerald-700">{guestSearch}</p>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCheckInOpen(false)}>Cancelar</Button>
              <Button onClick={handleConfirmCheckIn} className="bg-primary">Confirmar Asignación</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </div>
  )
}
