
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Trophy, Clock, CheckCircle2 } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";

export function DashboardStats() {
  const { user } = useUser();
  const db = useFirestore();

  const academicTasksQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'academicTasks'));
  }, [db, user]);

  const trainingSessionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'athleticTrainingSessions'));
  }, [db, user]);

  const { data: tasks } = useCollection(academicTasksQuery);
  const { data: sessions } = useCollection(trainingSessionsQuery);

  const completedTasks = tasks?.filter(t => t.status === 'completed').length || 0;
  const pendingTasks = tasks?.filter(t => t.status !== 'completed').length || 0;
  const totalTasks = tasks?.length || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate real training hours
  const totalTrainingMinutes = (sessions || []).reduce((acc, session) => {
    if (session.startTime && session.endTime) {
      const start = new Date(session.startTime).getTime();
      const end = new Date(session.endTime).getTime();
      return acc + Math.max(0, (end - start) / (1000 * 60));
    }
    return acc;
  }, 0);
  const totalTrainingHours = (totalTrainingMinutes / 60).toFixed(1);

  // Derive a "Sync Rate" based on session attendance vs scheduled (simulated for now but dynamic)
  // For MVP, we use the completion rate of academic tasks as the primary "Sync" metric
  const syncRate = completionRate;

  const stats = [
    {
      title: "ACTIVE TASKS",
      value: pendingTasks.toString(),
      description: `${totalTasks} total logged`,
      icon: BookOpen,
      color: "text-blue-500",
      accent: "border-blue-500/20",
    },
    {
      title: "TRAINING LOAD",
      value: `${totalTrainingHours}h`,
      description: `${sessions?.length || 0} sessions total`,
      icon: Trophy,
      color: "text-accent",
      accent: "border-accent/20",
    },
    {
      title: "SYNC RATE",
      value: `${syncRate}%`,
      description: "Academic completion",
      icon: CheckCircle2,
      color: "text-emerald-500",
      accent: "border-emerald-500/20",
    },
    {
      title: "CAPACITY",
      value: `${Math.min(100, (pendingTasks + (sessions?.length || 0)) * 5)}%`,
      description: "Estimated workload",
      icon: Clock,
      color: "text-purple-500",
      accent: "border-purple-500/20",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className={`premium-card transition-all hover:scale-[1.02] duration-300 border-l-2 ${stat.accent}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black italic tracking-widest text-muted-foreground uppercase">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black italic text-foreground tracking-tighter">{stat.value}</div>
            <p className="text-[10px] font-medium text-muted-foreground mt-1 uppercase tracking-tight">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
