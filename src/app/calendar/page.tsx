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
      detail: t.subject
    })),
    ...(sessions || []).filter(s => s.startTime.startsWith(selectedDateStr)).map(s => ({
      title: s.title,
      time: new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'training' as const,
      detail: s.location
    }))
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-foreground flex items-center gap-3">
            <CalendarDays className="h-8 w-8 md:h-10 md:w-10 text-accent" />
            TEMPORAL <span className="text-accent">FLOW</span>
          </h1>
          <p className="text-muted-foreground font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em]">Syncing Academic and Athletic Timelines</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 futuristic-card border-none overflow-hidden h-fit">
          <CardHeader className="bg-accent/5 border-b border-border/50 py-4">
            <CardTitle className="text-sm font-black italic uppercase tracking-widest text-accent">Global_Stream_Interface</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-8 flex items-center justify-center overflow-x-auto">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-3xl border border-border/50 p-4 bg-background/40 backdrop-blur-md w-full max-w-[350px]"
              classNames={{
                day_selected: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold shadow-lg shadow-primary/20",
                day_today: "bg-accent/20 text-accent font-black underline rounded-xl",
                day: "h-10 w-10 md:h-12 md:w-12 font-bold hover:bg-accent/10 transition-colors rounded-xl text-sm",
                head_cell: "text-muted-foreground font-black text-[9px] uppercase tracking-widest pb-4 w-10 md:w-12",
              }}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card className="futuristic-card border-none h-full bg-sidebar/30">
            <CardHeader className="p-6 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg md:text-xl font-black italic flex items-center gap-2 uppercase tracking-tight">
                  <Clock className="h-5 w-5 text-accent" />
                  AGENDA_{date?.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}
                </CardTitle>
                <Target className="h-5 w-5 text-muted-foreground opacity-30" />
              </div>
              <CardDescription className="font-mono text-[9px] md:text-[10px] uppercase tracking-widest">{dailyEvents.length} Active Nodes Detected</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {dailyEvents.length === 0 ? (
                  <div className="p-16 text-center text-muted-foreground font-mono text-xs italic opacity-60">
                    NO EVENTS RECORDED FOR THIS COORDINATE
                  </div>
                ) : (
                  dailyEvents.map((event, idx) => (
                    <div key={idx} className="p-5 md:p-6 flex items-center gap-4 md:gap-6 hover:bg-accent/5 transition-all group border-l-4 border-l-transparent hover:border-l-accent">
                      <div className="text-[10px] font-mono text-muted-foreground w-16 md:w-20 shrink-0 font-bold tracking-tighter uppercase whitespace-nowrap">{event.time}</div>
                      <div className={`w-1 md:w-1.5 h-10 md:h-12 rounded-full shrink-0 ${event.type === 'academic' ? 'bg-primary shadow-[0_0_10px_rgba(var(--primary),0.3)]' : 'bg-accent shadow-[0_0_10px_rgba(var(--accent),0.3)]'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 overflow-hidden">
                          {event.type === 'academic' ? <GraduationCap className="h-4 w-4 text-primary shrink-0" /> : <Dumbbell className="h-4 w-4 text-accent shrink-0" />}
                          <span className="text-base md:text-lg font-black italic text-foreground group-hover:text-accent transition-colors truncate uppercase tracking-tight">{event.title}</span>
                        </div>
                        <p className="text-[9px] md:text-[10px] font-mono text-muted-foreground mt-0.5 uppercase tracking-widest opacity-60 truncate">
                          {event.detail}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {dailyEvents.length > 0 && (
                <div className="p-6 md:p-8 bg-accent/5 border-t border-border/50 mt-2">
                  <h5 className="text-[10px] font-black uppercase text-accent mb-3 tracking-[0.2em] italic">Neural Summary_</h5>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium italic">
                    Performance sensors indicate high cognitive readiness. Prioritize your {dailyEvents.find(e => e.type === 'academic')?.title || 'academic load'} before peak metabolic activity.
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
