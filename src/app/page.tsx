
"use client"

import { DashboardStats } from "@/components/dashboard/stats-cards";
import { PerformanceChart } from "@/components/dashboard/performance-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, CalendarDays, Dumbbell, GraduationCap, Target, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, limit, orderBy } from "firebase/firestore";

export default function Home() {
  const { user } = useUser();
  const db = useFirestore();

  const academicTasksQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'academicTasks'),
      orderBy('dueDate', 'asc'),
      limit(3)
    );
  }, [db, user]);

  const trainingSessionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'athleticTrainingSessions'),
      orderBy('startTime', 'asc'),
      limit(3)
    );
  }, [db, user]);

  const { data: academicTasks } = useCollection(academicTasksQuery);
  const { data: trainingSessions } = useCollection(trainingSessionsQuery);

  return (
    <div className="space-y-12 max-w-6xl mx-auto animate-in fade-in duration-1000">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <Badge variant="outline" className="text-primary border-primary/20 font-bold px-4 py-1 uppercase tracking-widest text-[10px]">
            Elite Command Center
          </Badge>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground leading-[0.9]">
            Welcome, {user?.displayName?.split(' ')[0] || 'Athlete'}.
          </h1>
          <p className="text-muted-foreground font-medium text-lg md:text-xl max-w-xl">
            Your performance profile is synchronized and calibrated for peak operation.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="rounded-full px-8 h-14 font-bold border-2 hover:bg-muted" asChild>
            <Link href="/calendar">Schedule</Link>
          </Button>
          <Button className="rounded-full px-8 h-14 font-bold shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90" asChild>
            <Link href="/optimize">Optimize</Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-10">
          <PerformanceChart />
          
          <Card className="premium-card overflow-hidden bg-gradient-to-br from-card to-primary/5">
            <CardHeader className="py-6 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-primary" />
                <CardTitle className="text-xl font-bold italic uppercase tracking-tight">Neural Insight</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <p className="text-xl leading-relaxed text-foreground/90 font-medium italic">
                {academicTasks && academicTasks.length > 0 ? (
                  <>
                    "Your cognitive load is centered on <span className="text-primary font-bold">{academicTasks[0].title}</span>. Data suggests addressing this before your next high-intensity training phase."
                  </>
                ) : (
                  <>
                    "Neural systems are stable. Use this low-load window to initialize upcoming academic objectives for the current cycle."
                  </>
                )}
              </p>
              <Button variant="link" className="px-0 mt-6 text-primary font-bold group text-lg" asChild>
                <Link href="/optimize">
                  Optimize Command Stream <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <Card className="premium-card border-none shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/50">
              <div className="space-y-1">
                <CardTitle className="text-2xl font-black italic uppercase tracking-tight">Agenda</CardTitle>
                <CardDescription className="font-medium text-[10px] uppercase tracking-widest">Temporal Stream / 48H</CardDescription>
              </div>
              <Target className="h-6 w-6 text-primary opacity-30" />
            </CardHeader>
            <CardContent className="space-y-6 pt-8">
              {academicTasks?.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-5 rounded-[1.5rem] border bg-muted/20 group hover:border-primary/40 transition-all">
                  <div className="flex items-center gap-5 overflow-hidden">
                    <div className="p-3.5 rounded-2xl bg-primary/10 text-primary">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-black italic text-base truncate uppercase tracking-tight">{task.title}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{task.dueDate}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-primary/20 text-primary px-3">Acad</Badge>
                </div>
              ))}
              {trainingSessions?.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-5 rounded-[1.5rem] border bg-muted/20 group hover:border-accent/40 transition-all">
                  <div className="flex items-center gap-5 overflow-hidden">
                    <div className="p-3.5 rounded-2xl bg-accent/10 text-accent">
                      <Dumbbell className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-black italic text-base truncate uppercase tracking-tight">{session.title}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                        {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-accent/20 text-accent px-3">Athl</Badge>
                </div>
              ))}
              {(!academicTasks?.length && !trainingSessions?.length) && (
                <div className="py-20 text-center text-muted-foreground font-medium italic opacity-60">
                  No active vectors found in local stream.
                </div>
              )}
              <Button variant="ghost" className="w-full text-xs font-bold text-muted-foreground hover:text-primary mt-4 rounded-xl h-12 hover:bg-primary/5 uppercase tracking-widest" asChild>
                <Link href="/calendar">Expand Temporal Stream</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
