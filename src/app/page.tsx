"use client"

import { DashboardStats } from "@/components/dashboard/stats-cards";
import { PerformanceChart } from "@/components/dashboard/performance-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, CalendarDays, Dumbbell, GraduationCap, Zap, Trophy, Target } from "lucide-react";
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
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-border pb-6 md:pb-10">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 font-black italic text-[10px]">SYSTEMS ONLINE</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black italic tracking-tighter text-foreground leading-none">
            WELCOME BACK, <span className="text-accent uppercase">{user?.displayName?.split(' ')[0] || 'ATHLETE'}</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground font-medium">Neural pathways synchronized for today's objectives.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <Button variant="outline" className="border-border bg-card/50 hover:bg-accent/10 h-11 md:h-12 rounded-xl px-6 flex-1 lg:flex-none" asChild>
            <Link href="/calendar">
              <CalendarDays className="mr-2 h-4 w-4 text-accent" />
              CALENDAR
            </Link>
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-black h-11 md:h-12 rounded-xl px-6 shadow-xl shadow-primary/20 flex-1 lg:flex-none" asChild>
            <Link href="/optimize">
              <Sparkles className="mr-2 h-4 w-4" />
              SMART_OPTIMIZE
            </Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-6 md:gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          <PerformanceChart />
          
          <Card className="futuristic-card border-none overflow-hidden group">
            <div className="bg-gradient-to-r from-primary/10 via-transparent to-transparent p-6 md:p-8 border-b border-border/50">
              <div className="flex items-center gap-4">
                <div className="bg-primary p-2.5 md:p-3 rounded-2xl shadow-lg shadow-primary/30 shrink-0">
                  <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-black italic text-foreground uppercase tracking-tight">CORE_INSIGHT</h3>
                  <p className="text-[10px] md:text-xs text-muted-foreground font-mono">NEURAL ANALYSIS ENGINE</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="bg-accent/10 p-3 md:p-4 rounded-2xl shrink-0 border border-accent/20">
                  <Trophy className="h-6 w-6 md:h-8 md:w-8 text-accent" />
                </div>
                <div>
                  <p className="text-base md:text-lg leading-relaxed text-foreground/90 font-medium">
                    Your current workload analysis indicates an optimal performance window. 
                    Shift high-intensity <strong className="text-accent underline decoration-accent/30 underline-offset-4">Academic Blocks</strong> to 
                    the morning slots to capitalize on peak neurotransmitter levels.
                  </p>
                  <Button variant="link" className="px-0 text-accent h-auto mt-4 text-sm font-black italic group-hover:gap-3 transition-all" asChild>
                    <Link href="/optimize" className="flex items-center">
                      SYNCHRONIZE SCHEDULE <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 md:space-y-8">
          <Card className="futuristic-card border-none h-full bg-sidebar/50">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-xl font-black italic tracking-tight text-foreground uppercase">AGENDA</CardTitle>
                <Target className="h-5 w-5 text-accent opacity-50" />
              </div>
              <CardDescription className="font-mono text-[9px] md:text-[10px] uppercase tracking-widest text-muted-foreground">Next 72 Hour Operational Cycle</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="space-y-3">
                {academicTasks?.map((task) => (
                  <div key={task.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                      <div className="p-2 md:p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                        <GraduationCap className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-foreground truncate group-hover:text-accent transition-colors">{task.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase">{task.dueDate}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[9px] font-black shrink-0 ml-2">AC</Badge>
                  </div>
                ))}
                {trainingSessions?.map((session) => (
                  <div key={session.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                      <div className="p-2 md:p-3 rounded-xl bg-accent/10 text-accent shrink-0">
                        <Dumbbell className="h-4 w-4 md:h-5 md:w-5" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-foreground truncate group-hover:text-accent transition-colors">{session.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase">{new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[9px] font-black shrink-0 ml-2">ATH</Badge>
                  </div>
                ))}
                {(academicTasks?.length === 0 && trainingSessions?.length === 0) && (
                  <div className="p-12 text-center text-muted-foreground font-mono text-xs italic">
                    NO ACTIVE NODES DETECTED
                  </div>
                )}
              </div>
              <div className="p-4 mt-2">
                <Button variant="ghost" className="w-full text-xs font-black italic text-muted-foreground hover:text-foreground" asChild>
                  <Link href="/academic">FULL_SYSTEM_VIEW</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
