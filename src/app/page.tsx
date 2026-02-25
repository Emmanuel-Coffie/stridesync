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
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-bold px-3 py-1">
            Athlete Command
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Welcome, {user?.displayName?.split(' ')[0] || 'Athlete'}.
          </h1>
          <p className="text-muted-foreground font-medium text-lg">
            Your performance profile is synchronized and ready for analysis.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-full px-6 h-12 font-bold" asChild>
            <Link href="/calendar">View Schedule</Link>
          </Button>
          <Button className="rounded-full px-6 h-12 font-bold shadow-lg shadow-primary/20" asChild>
            <Link href="/optimize">Smart Optimize</Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <PerformanceChart />
          
          <Card className="premium-card overflow-hidden">
            <CardHeader className="bg-primary/5 border-b py-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg font-bold">Neural Insight</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-lg leading-relaxed text-foreground/80 font-medium italic">
                "Your cognitive load peaks in the next 4 hours. Prioritize your <span className="text-primary font-bold">Physics Labs</span> now before your high-intensity training window at 4:00 PM."
              </p>
              <Button variant="link" className="px-0 mt-4 text-primary font-bold group" asChild>
                <Link href="/optimize">
                  Optimize Workflow <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="premium-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl font-bold">Upcoming Agenda</CardTitle>
                <CardDescription>Next 48 hours</CardDescription>
              </div>
              <Target className="h-5 w-5 text-primary opacity-50" />
            </CardHeader>
            <CardContent className="space-y-4">
              {academicTasks?.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/30 group hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold truncate text-sm">{task.title}</p>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{task.dueDate}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tighter">Acad</Badge>
                </div>
              ))}
              {trainingSessions?.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/30 group hover:border-accent/30 transition-colors">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="p-2.5 rounded-lg bg-accent/10 text-accent">
                      <Dumbbell className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold truncate text-sm">{session.title}</p>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                        {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tighter">Athl</Badge>
                </div>
              ))}
              {(!academicTasks?.length && !trainingSessions?.length) && (
                <div className="py-12 text-center text-muted-foreground font-medium italic">
                  No active tasks found.
                </div>
              )}
              <Button variant="ghost" className="w-full text-xs font-bold text-muted-foreground hover:text-primary mt-2" asChild>
                <Link href="/calendar">See Full Calendar</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}