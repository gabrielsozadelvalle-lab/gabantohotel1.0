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
  Bed,
  CheckCircle2,
  XCircle,
  Timer,
  RefreshCcw
} from "lucide-react"
import { Input } from "@/components/ui/input"

const roomData = [
  { id: 1, number: "101", type: "Standard", status: "Available", guest: null, price: 85 },
  { id: 2, number: "102", type: "Standard", status: "Occupied", guest: "Marco Polo", price: 85 },
  { id: 3, number: "103", type: "Standard", status: "Cleaning", guest: null, price: 85 },
  { id: 4, number: "201", type: "Deluxe", status: "Available", guest: null, price: 120 },
  { id: 5, number: "202", type: "Deluxe", status: "Occupied", guest: "Ana Frank", price: 120 },
  { id: 6, number: "203", type: "Deluxe", status: "Maintenance", guest: null, price: 120 },
  { id: 7, number: "301", type: "Suite", status: "Occupied", guest: "Leonardo Da Vinci", price: 250 },
  { id: 8, number: "302", type: "Suite", status: "Available", guest: null, price: 250 },
]

export default function RoomsPage() {
  const [filter, setFilter] = useState("All")

  const statusColors = {
    Available: "bg-emerald-500",
    Occupied: "bg-primary",
    Cleaning: "bg-amber-500",
    Maintenance: "bg-destructive",
  }

  const statusIcons = {
    Available: <CheckCircle2 className="h-3 w-3 mr-1" />,
    Occupied: <Bed className="h-3 w-3 mr-1" />,
    Cleaning: <RefreshCcw className="h-3 w-3 mr-1" />,
    Maintenance: <XCircle className="h-3 w-3 mr-1" />,
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Gestión de Habitaciones</h1>
          </div>
          <Button size="sm" className="bg-accent hover:bg-accent/90">
            <Plus className="h-4 w-4 mr-2" />
            Añadir Habitación
          </Button>
        </header>

        <main className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por número o huésped..." className="pl-9 bg-white border-none shadow-sm" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
              {["All", "Available", "Occupied", "Cleaning", "Maintenance"].map((f) => (
                <Button 
                  key={f} 
                  variant={filter === f ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="rounded-full px-4"
                >
                  {f === "All" ? "Todas" : f}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {roomData.map((room) => (
              <Card key={room.id} className="border-none shadow-sm hover:shadow-md transition-shadow bg-white group">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">#{room.number}</span>
                    <Badge variant="outline" className="text-[10px] font-normal uppercase tracking-wider">
                      {room.type}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`h-2.5 w-2.5 rounded-full ${statusColors[room.status as keyof typeof statusColors]} mr-2`} />
                        <span className="text-sm font-medium">{room.status}</span>
                      </div>
                      <span className="text-sm font-bold text-primary">${room.price}/noche</span>
                    </div>

                    <div className="p-3 rounded-lg bg-secondary/50 min-h-[56px] flex flex-col justify-center">
                      {room.guest ? (
                        <>
                          <p className="text-xs text-muted-foreground mb-0.5">Huésped actual</p>
                          <p className="text-sm font-semibold text-foreground truncate">{room.guest}</p>
                        </>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">Sin huésped asignado</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {room.status === "Available" ? (
                        <Button size="sm" className="w-full bg-primary col-span-2">Asignar</Button>
                      ) : room.status === "Occupied" ? (
                        <>
                          <Button size="sm" variant="outline" className="w-full">Check-out</Button>
                          <Button size="sm" variant="ghost" className="w-full">Factura</Button>
                        </>
                      ) : room.status === "Cleaning" ? (
                        <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-600 col-span-2">Marcar Listo</Button>
                      ) : (
                        <Button size="sm" variant="outline" className="w-full col-span-2">Ver Detalles</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
