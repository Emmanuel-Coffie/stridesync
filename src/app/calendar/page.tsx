"use client"

import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { GraduationCap, Dumbbell, CalendarDays, Clock, Target } from "lucide-react"
import { useState } from "react"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"

export default function CalendarView() {
  const { user } = useUser();
  const db = useFirestore();
  const [date, setDate] = useState<Date | undefined>(new Date());

  const academicQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'academicTasks'), orderBy('dueDate', 'asc'));
  }, [db, user]);

  const trainingQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'athleticTrainingSessions'), orderBy('startTime', 'asc'));
  }, [db, user]);

  const { data: tasks } = useCollection(academicQuery);
  const { data: sessions } = useCollection(trainingQuery);

  const selectedDateStr = date ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0] : '';
  
  const dailyEvents = [
    ...(tasks || []).filter(t => t.dueDate === selectedDateStr).map(t => ({
      title: t.title,
      time: 'ALL DAY',
      type: 'academic' as const,
      subject: t.subject
    })),
    ...(sessions || []).filter(s => s.startTime.startsWith(selectedDateStr)).map(s => ({
      title: s.title,
      time: new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'training' as const,
      location: s.location
    }))
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-foreground flex items-center gap-3">
            <CalendarDays className="h-10 w-10 text-accent" />
            TEMPORAL <span className="text-accent">FLOW</span>
          </h1>
          <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em] mt-2">Syncing Academic and Athletic Timelines</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-7 futuristic-card border-none overflow-hidden">
          <CardHeader className="bg-accent/5 border-b border-border">
            <CardTitle className="text-lg font-black italic">GLOBAL_STREAM</CardTitle>
          </CardHeader>
          <CardContent className="p-8 flex items-center justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-3xl border border-border p-4 bg-background/60 backdrop-blur-md"
              classNames={{
                day_selected: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl",
                day_today: "bg-accent/20 text-accent font-black underline rounded-xl",
                day: "h-12 w-12 font-bold hover:bg-accent/10 transition-colors rounded-xl",
                head_cell: "text-muted-foreground font-black text-[10px] uppercase tracking-widest pb-4",
              }}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card className="futuristic-card border-none h-full bg-sidebar/50">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black italic flex items-center gap-2">
                  <Clock className="h-5 w-5 text-accent" />
                  AGENDA_{date?.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}
                </CardTitle>
                <Target className="h-5 w-5 text-muted-foreground opacity-30" />
              </div>
              <CardDescription className="font-mono text-[10px] uppercase tracking-widest">{dailyEvents.length} Active Nodes Detected</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {dailyEvents.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground font-mono text-xs italic">
                    NO EVENTS RECORDED FOR THIS COORDINATE
                  </div>
                ) : (
                  dailyEvents.map((event, idx) => (
                    <div key={idx} className="p-6 flex items-center gap-6 hover:bg-accent/5 transition-all group border-l-4 border-l-transparent hover:border-l-accent">
                      <div className="text-[10px] font-mono text-muted-foreground w-20 shrink-0 font-bold tracking-tighter">{event.time}</div>
                      <div className={`w-1.5 h-12 rounded-full ${event.type === 'academic' ? 'bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]' : 'bg-accent shadow-[0_0_10px_rgba(var(--accent),0.5)]'}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {event.type === 'academic' ? <GraduationCap className="h-4 w-4 text-primary" /> : <Dumbbell className="h-4 w-4 text-accent" />}
                          <span className="text-lg font-black italic text-foreground group-hover:text-accent transition-colors">{event.title}</span>
                        </div>
                        <p className="text-[10px] font-mono text-muted-foreground mt-1 uppercase tracking-widest opacity-60">
                          {event.type === 'academic' ? event.subject : event.location}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {dailyEvents.length > 0 && (
                <div className="p-8 bg-accent/5 border-t border-border mt-4">
                  <h5 className="text-[10px] font-black uppercase text-accent mb-3 tracking-[0.2em]">Daily Intelligence Summary</h5>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">
                    System suggests high cognitive output for morning academic blocks. Ensure electrolyte replenishment prior to athletic sessions at {dailyEvents.find(e => e.type === 'training')?.time || 'scheduled times'}.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}