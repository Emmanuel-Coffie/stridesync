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
  const { user, isUserLoading } = useUser();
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

  if (!user && !isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-accent/20 blur-[100px] rounded-full" />
          <Zap className="h-24 w-24 text-accent relative animate-pulse fill-accent/10" />
        </div>
        <h1 className="text-6xl font-black italic tracking-tighter text-foreground mb-6">STRIDE<span className="text-accent">SYNC</span></h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed font-light">
          The next generation of athlete management. Sync your academic dominance with your physical peak. 
          Powered by intelligence, designed for champions.
        </p>
        <div className="flex gap-4">
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-10 h-14 rounded-2xl shadow-2xl shadow-primary/20 text-lg italic">
            INITIALIZE SYSTEMS
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20 font-black italic">SYSTEMS ONLINE</Badge>
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">v2.4.0 ALPHA</span>
          </div>
          <h1 className="text-5xl font-black italic tracking-tighter text-foreground">
            WELCOME BACK, <span className="text-accent uppercase">{user?.displayName?.split(' ')[0] || 'ATHLETE'}</span>
          </h1>
          <p className="text-muted-foreground mt-2 font-medium">Ready for your next cycle of excellence?</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="border-border bg-card/50 hover:bg-accent/10 h-12 rounded-xl px-6" asChild>
            <Link href="/calendar">
              <CalendarDays className="mr-2 h-4 w-4 text-accent" />
              CALENDAR_STREAM
            </Link>
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-black h-12 rounded-xl px-6 shadow-xl shadow-primary/20" asChild>
            <Link href="/optimize">
              <Sparkles className="mr-2 h-4 w-4" />
              SMART_OPTIMIZE
            </Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <PerformanceChart />
          
          <Card className="futuristic-card border-none overflow-hidden group">
            <div className="bg-gradient-to-r from-primary/10 via-transparent to-transparent p-8 border-b border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-primary p-3 rounded-2xl shadow-lg shadow-primary/30">
                    <Sparkles className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black italic text-foreground flex items-center gap-2">
                      CORE_INSIGHT
                    </h3>
                    <p className="text-sm text-muted-foreground font-mono">Neural Analysis Engine</p>
                  </div>
                </div>
              </div>
            </div>
            <CardContent className="p-8">
              <div className="flex items-start gap-6">
                <div className="bg-accent/10 p-4 rounded-2xl shrink-0 border border-accent/20">
                  <Trophy className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <p className="text-lg leading-relaxed text-foreground/90">
                    Your current workload analysis indicates a 15% increase in cognitive load. 
                    We recommend shifting <strong className="text-accent underline decoration-accent/30 underline-offset-4">Weight Training</strong> to 
                    the 06:00 slot to maximize neuro-recovery windows before your exams.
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

        <div className="space-y-8">
          <Card className="futuristic-card border-none h-full bg-sidebar/50">
            <CardHeader className="p-8 pb-4">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-xl font-black italic tracking-tight text-foreground">UPCOMING_AGENDA</CardTitle>
                <Target className="h-5 w-5 text-accent" />
              </div>
              <CardDescription className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Next 72 Hour Operational Cycle</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="space-y-3">
                {academicTasks?.map((task) => (
                  <div key={task.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">{task.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase">{task.dueDate}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[9px] font-black">{task.priority.slice(0, 1)}</Badge>
                  </div>
                ))}
                {trainingSessions?.map((session) => (
                  <div key={session.id} className="p-4 rounded-2xl bg-background/50 border border-border/50 flex items-center justify-between hover:bg-accent/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-accent/10 text-accent">
                        <Dumbbell className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">{session.title}</p>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase">{session.startTime}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-border text-[9px] font-black">ATH</Badge>
                  </div>
                ))}
                {(academicTasks?.length === 0 && trainingSessions?.length === 0) && (
                  <div className="p-8 text-center text-muted-foreground font-mono text-xs italic">
                    NO ACTIVE NODES DETECTED
                  </div>
                )}
              </div>
              <div className="p-4 mt-4">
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