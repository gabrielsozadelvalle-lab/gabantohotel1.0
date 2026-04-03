
"use client"

import React, { useEffect, useState } from "react"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  CalendarDays, 
  ChevronRight, 
  Filter, 
  Plus,
  Users,
  MapPin
} from "lucide-react"

const upcomingReservations = [
  { id: 1, guest: "Robert Smith", checkIn: "Mar 15", checkOut: "Mar 18", guests: 2, room: "201", status: "Confirmado" },
  { id: 2, guest: "Marie Curie", checkIn: "Mar 16", checkOut: "Mar 20", guests: 1, room: "105", status: "Pendiente" },
  { id: 3, guest: "Albert Einstein", checkIn: "Mar 17", checkOut: "Mar 17", guests: 3, room: "302", status: "Confirmado" },
  { id: 4, guest: "Galileo Galilei", checkIn: "Mar 20", checkOut: "Mar 25", guests: 2, room: "108", status: "Confirmado" },
  { id: 5, guest: "Isaac Newton", checkIn: "Mar 22", checkOut: "Mar 24", guests: 1, room: "401", status: "Confirmado" },
]

export default function ReservationsPage() {
  const [date, setDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    setDate(new Date())
  }, [])

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <SidebarInset className="bg-background/50">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-xl font-bold font-headline text-primary">Reservas</h1>
          </div>
          <Button size="sm" className="bg-accent hover:bg-accent/90">
            <Plus className="h-4 w-4 mr-2" />
            Nueva Reserva
          </Button>
        </header>

        <main className="p-6 md:p-8 grid gap-6 lg:grid-cols-12 w-full">
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <Card className="border-none shadow-sm bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Calendario</CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border-none w-full"
                />
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Estado de Reservas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center">
                    <div className="h-2 w-2 rounded-full bg-primary mr-2" />
                    Confirmadas
                  </span>
                  <span className="font-semibold">24</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center">
                    <div className="h-2 w-2 rounded-full bg-amber-500 mr-2" />
                    Pendientes
                  </span>
                  <span className="font-semibold">8</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center">
                    <div className="h-2 w-2 rounded-full bg-destructive mr-2" />
                    Canceladas
                  </span>
                  <span className="font-semibold">2</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Próximas Llegadas</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrar
                </Button>
              </div>
            </div>

            <div className="grid gap-4 w-full">
              {upcomingReservations.map((res) => (
                <Card key={res.id} className="border-none shadow-sm bg-white hover:bg-muted/10 transition-colors cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
                          <Users className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{res.guest}</h3>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-xs text-muted-foreground flex items-center">
                              <CalendarDays className="h-3 w-3 mr-1" />
                              {res.checkIn} - {res.checkOut}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              Hab. {res.room}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between md:justify-end gap-6">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Estado</p>
                          <Badge 
                            variant={res.status === "Confirmado" ? "secondary" : "outline"}
                            className={`mt-1 font-normal ${res.status === "Confirmado" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none" : ""}`}
                          >
                            {res.status}
                          </Badge>
                        </div>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}
