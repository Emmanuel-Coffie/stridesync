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
    <div className="space-y-8 md:space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto w-full">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-b border-border pb-8 md:pb-12">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 font-black italic text-[10px] tracking-widest uppercase">SYSTEMS ONLINE</Badge>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black italic tracking-tighter text-foreground leading-none">
            WELCOME BACK, <span className="text-accent uppercase">{user?.displayName?.split(' ')[0] || 'ATHLETE'}</span>
          </h1>
          <p className="text-base md:text-xl text-muted-foreground font-medium max-w-xl italic">
            Neural pathways synchronized. Your combined load for the current cycle is optimized for peak performance.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <Button variant="outline" className="border-border bg-card/50 hover:bg-accent/10 h-12 md:h-14 rounded-2xl px-8 flex-1 lg:flex-none text-base font-bold italic border-2" asChild>
            <Link href="/calendar">
              <CalendarDays className="mr-2 h-5 w-5 text-accent" />
              CALENDAR_FEED
            </Link>
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-black h-12 md:h-14 rounded-2xl px-8 shadow-2xl shadow-primary/20 flex-1 lg:flex-none text-base italic tracking-tight" asChild>
            <Link href="/optimize">
              <Sparkles className="mr-2 h-5 w-5" />
              SMART_OPTIMIZE
            </Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <PerformanceChart />
          
          <Card className="futuristic-card border-none overflow-hidden group border-t-4 border-t-accent/50">
            <div className="bg-gradient-to-r from-primary/10 via-transparent to-transparent p-6 md:p-10 border-b border-border/50">
              <div className="flex items-center gap-5">
                <div className="bg-primary p-3 md:p-4 rounded-2xl shadow-2xl shadow-primary/30 shrink-0">
                  <Sparkles className="h-6 w-6 md:h-7 md:w-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-2xl md:text-3xl font-black italic text-foreground uppercase tracking-tight">CORE_INSIGHT</h3>
                  <p className="text-xs text-muted-foreground font-mono tracking-[0.2em] mt-1">NEURAL ANALYSIS ENGINE</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6 md:p-10">
              <div className="flex flex-col sm:flex-row items-start gap-8">
                <div className="bg-accent/10 p-4 md:p-5 rounded-3xl shrink-0 border border-accent/20">
                  <Trophy className="h-8 w-8 md:h-10 md:w-10 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-lg md:text-2xl leading-relaxed text-foreground/90 font-medium italic">
                    Workload analysis detects an optimal <strong className="text-accent underline decoration-accent/30 underline-offset-8">Cognitive Window</strong> between 08:00 and 11:00. 
                    Accelerate your high-intensity academic blocks to this slot to maximize retention before training fatigue.
                  </p>
                  <Button variant="link" className="px-0 text-accent h-auto mt-6 text-base font-black italic group-hover:gap-4 transition-all" asChild>
                    <Link href="/optimize" className="flex items-center">
                      EXECUTE SYNC PROTOCOL <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card className="futuristic-card border-none h-full bg-sidebar/50 border-r-4 border-r-primary/20">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-2xl font-black italic tracking-tight text-foreground uppercase">AGENDA</CardTitle>
                <Target className="h-6 w-6 text-accent opacity-50" />
              </div>
              <CardDescription className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Current Operational Cycle</CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0">
              <div className="space-y-4">
                {academicTasks?.map((task) => (
                  <div key={task.id} className="p-5 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/10 transition-all cursor-pointer group hover:border-accent/30 hover:translate-x-1">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                        <GraduationCap className="h-5 w-5 md:h-6 md:w-6" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-base font-bold text-foreground truncate group-hover:text-accent transition-colors">{task.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{task.dueDate}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[10px] font-black shrink-0 ml-3 bg-card/40">ACAD</Badge>
                  </div>
                ))}
                {trainingSessions?.map((session) => (
                  <div key={session.id} className="p-5 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/10 transition-all cursor-pointer group hover:border-accent/30 hover:translate-x-1">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="p-3 rounded-xl bg-accent/10 text-accent shrink-0">
                        <Dumbbell className="h-5 w-5 md:h-6 md:w-6" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-base font-bold text-foreground truncate group-hover:text-accent transition-colors">{session.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mt-1">
                          {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[10px] font-black shrink-0 ml-3 bg-card/40">ATHL</Badge>
                  </div>
                ))}
                {(academicTasks?.length === 0 && trainingSessions?.length === 0) && (
                  <div className="py-20 text-center text-muted-foreground font-mono text-sm italic opacity-40">
                    NO ACTIVE NODES DETECTED
                  </div>
                )}
              </div>
              <div className="p-4 mt-4">
                <Button variant="ghost" className="w-full text-xs font-black italic text-muted-foreground hover:text-foreground hover:bg-accent/5 rounded-xl py-6 border border-dashed border-border" asChild>
                  <Link href="/academic">FULL_SYSTEM_INTERFACE</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
