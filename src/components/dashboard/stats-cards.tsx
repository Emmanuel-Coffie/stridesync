
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Trophy, Clock, CheckCircle2 } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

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

  const stats = [
    {
      title: "ACTIVE TASKS",
      value: pendingTasks.toString(),
      description: `${totalTasks} total logged`,
      icon: BookOpen,
      color: "text-blue-400",
      accent: "border-blue-500/20",
    },
    {
      title: "TRAINING LOAD",
      value: `${(sessions?.length || 0) * 1.5}h`,
      description: `${sessions?.length || 0} sessions total`,
      icon: Trophy,
      color: "text-accent",
      accent: "border-accent/20",
    },
    {
      title: "PEAK CAPACITY",
      value: "82%",
      description: "Optimal workload state",
      icon: Clock,
      color: "text-purple-400",
      accent: "border-purple-500/20",
    },
    {
      title: "SYNC RATE",
      value: `${completionRate}%`,
      description: "Weekly completion rate",
      icon: CheckCircle2,
      color: "text-emerald-400",
      accent: "border-emerald-500/20",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className={`futuristic-card border-none transition-all hover:scale-[1.02] duration-300 border-l-2 ${stat.accent}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black italic tracking-widest text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black italic text-white">{stat.value}</div>
            <p className="text-[10px] font-mono text-muted-foreground mt-1 uppercase tracking-tight">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
