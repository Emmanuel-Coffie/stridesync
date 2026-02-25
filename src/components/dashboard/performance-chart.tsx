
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

  // Generate mock distribution based on actual counts for visual variety
  const chartData = [
    { day: "Mon", academic: (tasks?.length || 0) * 0.4, training: (sessions?.length || 0) * 0.3 },
    { day: "Tue", academic: (tasks?.length || 0) * 0.3, training: (sessions?.length || 0) * 0.5 },
    { day: "Wed", academic: (tasks?.length || 0) * 0.6, training: (sessions?.length || 0) * 0.2 },
    { day: "Thu", academic: (tasks?.length || 0) * 0.2, training: (sessions?.length || 0) * 0.7 },
    { day: "Fri", academic: (tasks?.length || 0) * 0.5, training: (sessions?.length || 0) * 0.4 },
    { day: "Sat", academic: (tasks?.length || 0) * 0.1, training: (sessions?.length || 0) * 0.9 },
    { day: "Sun", academic: (tasks?.length || 0) * 0.1, training: (sessions?.length || 0) * 0.6 },
  ]

  const chartConfig = {
    academic: {
      label: "Academic Vectors",
      color: "hsl(var(--primary))",
    },
    training: {
      label: "Athletic Vectors",
      color: "hsl(var(--accent))",
    },
  } satisfies ChartConfig

  return (
    <Card className="futuristic-card border-none">
      <CardHeader>
        <CardTitle className="text-xl font-black italic text-white tracking-tight">VECTOR_DISTRIBUTION</CardTitle>
        <CardDescription className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Weekly System Load Analysis</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold' }}
            />
            <YAxis hide />
            <ChartTooltip content={<ChartTooltipContent hideLabel className="bg-card/95 backdrop-blur-xl border-white/10" />} />
            <Bar
              dataKey="academic"
              fill="var(--color-academic)"
              radius={[4, 4, 0, 0]}
              barSize={16}
              className="opacity-80 hover:opacity-100 transition-opacity"
            />
            <Bar
              dataKey="training"
              fill="var(--color-training)"
              radius={[4, 4, 0, 0]}
              barSize={16}
              className="opacity-80 hover:opacity-100 transition-opacity"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
