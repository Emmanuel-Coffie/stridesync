
"use client"

import { Dumbbell, Plus, Timer, MapPin, ChevronRight, Activity, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

export default function TrainingPlanner() {
  const sessions = [
    { title: 'Morning Sprint Intervals', type: 'Training', duration: '45 mins', location: 'University Track', intensity: 'High', status: 'completed' },
    { title: 'Full Body Strength', type: 'Weights', duration: '60 mins', location: 'Varsity Gym', intensity: 'Medium', status: 'upcoming' },
    { title: 'Technical Drills', type: 'Practice', duration: '90 mins', location: 'Sports Field', intensity: 'Medium', status: 'upcoming' },
    { title: 'Yoga & Mobility', type: 'Recovery', duration: '30 mins', location: 'Home', intensity: 'Low', status: 'pending' },
  ];

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Dumbbell className="h-8 w-8 text-accent" />
            Athletic Planner
          </h1>
          <p className="text-muted-foreground">Manage your sessions, recovery, and games.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Schedule Session
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="md:col-span-1 border-none shadow-sm bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" /> Weekly Load
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12.5 hrs</div>
            <p className="text-xs opacity-80 mt-1">75% of target capacity</p>
            <Progress value={75} className="h-2 mt-4 bg-white/20" />
          </CardContent>
        </Card>
        
        <div className="md:col-span-3 grid gap-4 sm:grid-cols-3">
          <Card className="border-none shadow-sm">
            <CardContent className="pt-6">
              <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Rest Days</div>
              <div className="text-2xl font-bold">2</div>
              <div className="flex items-center text-emerald-600 text-xs mt-1">
                <Zap className="h-3 w-3 mr-1" /> Feeling Recovered
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="pt-6">
              <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Avg Intensity</div>
              <div className="text-2xl font-bold">Medium</div>
              <div className="text-muted-foreground text-xs mt-1">Balanced Load</div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="pt-6">
              <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Next Game</div>
              <div className="text-2xl font-bold">Sat</div>
              <div className="text-primary text-xs mt-1 font-semibold">4 days out</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold font-headline">Training Agenda</h3>
        <div className="grid gap-4">
          {sessions.map((session, idx) => (
            <Card key={idx} className="border-none shadow-sm overflow-hidden hover:translate-x-1 transition-transform cursor-pointer">
              <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center">
                <div className={`w-2 self-stretch ${
                  session.type === 'Training' ? 'bg-blue-500' : 
                  session.type === 'Weights' ? 'bg-purple-500' : 
                  session.type === 'Recovery' ? 'bg-cyan-500' : 'bg-amber-500'
                }`} />
                <div className="p-4 flex-1 grid sm:grid-cols-4 items-center gap-4">
                  <div className="sm:col-span-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold">{session.title}</h4>
                      {session.status === 'completed' && <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 text-[10px]">Logged</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Timer className="h-3 w-3" /> {session.duration}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {session.location}</span>
                    </div>
                  </div>
                  <div>
                    <Badge variant="outline" className="font-normal text-[10px]">Intensity: {session.intensity}</Badge>
                  </div>
                  <div className="flex justify-end">
                    <Button variant="ghost" size="icon">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
