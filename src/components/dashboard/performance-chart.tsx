
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { day: "Mon", academic: 4, training: 2 },
  { day: "Tue", academic: 3, training: 3 },
  { day: "Wed", academic: 5, training: 1.5 },
  { day: "Thu", academic: 2, training: 4 },
  { day: "Fri", academic: 4, training: 2 },
  { day: "Sat", academic: 1, training: 5 },
  { day: "Sun", academic: 0.5, training: 2 },
]

const chartConfig = {
  academic: {
    label: "Academic (Hours)",
    color: "hsl(var(--primary))",
  },
  training: {
    label: "Training (Hours)",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig

export function PerformanceChart() {
  return (
    <Card className="border-none shadow-sm">
      <CardHeader>
        <CardTitle>Activity Distribution</CardTitle>
        <CardDescription>Visualizing your balance between study and sport this week.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value}
            />
            <YAxis hide />
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Bar
              dataKey="academic"
              fill="var(--color-academic)"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
            <Bar
              dataKey="training"
              fill="var(--color-training)"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
