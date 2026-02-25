
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query } from "firebase/firestore"

export function PerformanceChart() {
  const { user } = useUser();
  const db = useFirestore();

  const academicQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'academicTasks'));
  }, [db, user]);

  const trainingQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'athleticTrainingSessions'));
  }, [db, user]);

  const { data: tasks } = useCollection(academicQuery);
  const { data: sessions } = useCollection(trainingQuery);

  // Group data by day of the week
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const rawData = days.map((day, index) => {
    const dayTasks = (tasks || []).filter(t => {
      const d = new Date(t.dueDate);
      return d.getDay() === index;
    }).length;
    
    const daySessions = (sessions || []).filter(s => {
      const d = new Date(s.startTime);
      return d.getDay() === index;
    }).length;

    return { 
      day, 
      academic: dayTasks || 0.1, // Small base for visual consistency if empty
      training: daySessions || 0.1 
    };
  });

  // Reorder to start from Monday
  const chartData = [...rawData.slice(1), rawData[0]];

  const chartConfig = {
    academic: {
      label: "Academic Load",
      color: "hsl(var(--primary))",
    },
    training: {
      label: "Training Load",
      color: "hsl(var(--accent))",
    },
  } satisfies ChartConfig

  return (
    <Card className="premium-card overflow-hidden">
      <CardHeader>
        <CardTitle className="text-xl font-black italic text-foreground tracking-tight uppercase">Performance Vectors</CardTitle>
        <CardDescription className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Weekly Activity Distribution</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsla(var(--foreground), 0.05)" />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tick={{ fill: 'hsla(var(--foreground), 0.4)', fontSize: 10, fontWeight: '800' }}
            />
            <YAxis hide />
            <ChartTooltip content={<ChartTooltipContent hideLabel className="bg-card/95 backdrop-blur-xl border-border" />} />
            <Bar
              dataKey="academic"
              fill="var(--color-academic)"
              radius={[4, 4, 0, 0]}
              barSize={24}
              className="opacity-90 hover:opacity-100 transition-opacity"
            />
            <Bar
              dataKey="training"
              fill="var(--color-training)"
              radius={[4, 4, 0, 0]}
              barSize={24}
              className="opacity-90 hover:opacity-100 transition-opacity"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
