
"use client"

import React, { useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Mail, Phone, Edit, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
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
import { useToast } from "@/hooks/use-toast"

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

export default function GuestsPage() {
  const { toast } = useToast()
  const firestore = useFirestore();

  // Suscribirse a la colección de huéspedes
  const guestsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'guests');
  }, [firestore]);
  
  const { data: guestsFromDb, isLoading } = useCollection(guestsQuery);

  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newGuest, setNewGuest] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: ""
  })

  const guests = guestsFromDb || [];

  const handleAddGuest = () => {
    if (!newGuest.firstName || !newGuest.lastName || !newGuest.email || !firestore) {
      toast({
        title: "Campos requeridos",
        description: "Nombre, apellido y correo son obligatorios.",
        variant: "destructive"
      })
      return
    }

    const guestId = crypto.randomUUID();
    
    addDocumentNonBlocking(collection(firestore, 'guests'), {
      id: guestId,
      firstName: newGuest.firstName,
      lastName: newGuest.lastName,
      email: newGuest.email,
      phone: newGuest.phone,
      address: newGuest.address,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddDialogOpen(false)
    setNewGuest({ firstName: "", lastName: "", email: "", phone: "", address: "" })
    
    toast({
      title: "Huésped registrado",
      description: `${newGuest.firstName} ${newGuest.lastName} ha sido añadido exitosamente.`,
    })
  }

  const handleDeleteGuest = (id: string) => {
    if (!firestore) return;
    const guestRef = doc(firestore, 'guests', id);
    deleteDocumentNonBlocking(guestRef);
    toast({ title: "Huésped eliminado", variant: "destructive" });
  }

  const filteredGuests = guests.filter(g => 
    `${g.firstName} ${g.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Huéspedes</h1>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-accent hover:bg-accent/90">
                <Plus className="h-4 w-4 mr-2" />
                Registrar Huésped
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Registrar Nuevo Huésped</DialogTitle>
                <DialogDescription>
                  Completa la información del cliente para guardarlo en el sistema.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Nombre</Label>
                    <Input id="firstName" value={newGuest.firstName} onChange={e => setNewGuest({...newGuest, firstName: e.target.value})} placeholder="Ej. Ana" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Apellido</Label>
                    <Input id="lastName" value={newGuest.lastName} onChange={e => setNewGuest({...newGuest, lastName: e.target.value})} placeholder="Ej. Frank" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input id="email" type="email" value={newGuest.email} onChange={e => setNewGuest({...newGuest, email: e.target.value})} placeholder="ana.frank@email.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input id="phone" value={newGuest.phone} onChange={e => setNewGuest({...newGuest, phone: e.target.value})} placeholder="+505 8888-8888" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Dirección</Label>
                  <Input id="address" value={newGuest.address} onChange={e => setNewGuest({...newGuest, address: e.target.value})} placeholder="Ciudad, País" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
                <Button onClick={handleAddGuest} className="bg-accent">Registrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <main className="p-6 md:p-8 space-y-6 w-full">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center w-full">
            <div className="relative w-full md:w-1/3 xl:w-1/4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar por nombre o correo..." 
                className="pl-9 bg-white border-none shadow-sm" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Badge variant="secondary" className="px-4 py-1">
              {filteredGuests.length} Clientes registrados
            </Badge>
          </div>

          <Card className="border-none shadow-sm bg-white overflow-hidden w-full">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="h-32 flex items-center justify-center text-muted-foreground">
                  Cargando clientes...
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-6">Huésped</TableHead>
                      <TableHead>Información de Contacto</TableHead>
                      <TableHead>Dirección</TableHead>
                      <TableHead className="text-right pr-6">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGuests.map((guest) => (
                      <TableRow key={guest.id} className="group">
                        <TableCell className="pl-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold">
                              {guest.firstName[0]}{guest.lastName[0]}
                            </div>
                            <div>
                              <p className="font-semibold">{guest.firstName} {guest.lastName}</p>
                              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">ID: {guest.id.substring(0, 5)}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Mail className="h-3 w-3 mr-2" />
                              {guest.email}
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Phone className="h-3 w-3 mr-2" />
                              {guest.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {guest.address}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteGuest(guest.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredGuests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                          No se encontraron resultados.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}
