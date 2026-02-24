
import { DashboardStats } from "@/components/dashboard/stats-cards";
import { PerformanceChart } from "@/components/dashboard/performance-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, CalendarDays, Dumbbell, GraduationCap } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const upcomingEvents = [
    { type: 'academic', title: 'Macroeconomics Paper', time: 'Tomorrow, 5:00 PM', priority: 'high' },
    { type: 'training', title: 'Elite Track Practice', time: 'Wednesday, 6:00 AM', priority: 'medium' },
    { type: 'academic', title: 'Calculus Quiz', time: 'Thursday, 10:30 AM', priority: 'high' },
    { type: 'training', title: 'Strength & Conditioning', time: 'Friday, 3:00 PM', priority: 'low' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-extrabold tracking-tight text-primary">Welcome Back, Champ</h1>
          <p className="text-muted-foreground mt-1">Ready to conquer your academics and athletics today?</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/calendar">
              <CalendarDays className="mr-2 h-4 w-4" />
              View Calendar
            </Link>
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
            <Link href="/optimize" className="flex items-center">
              <Sparkles className="mr-2 h-4 w-4" />
              Optimize Schedule
            </Link>
          </Button>
        </div>
      </div>

      <DashboardStats />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <PerformanceChart />
          
          <Card className="border-none shadow-sm overflow-hidden">
            <div className="bg-primary/5 p-6 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold font-headline flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI Insight
                  </h3>
                  <p className="text-sm text-muted-foreground">Personalized suggestion based on your workload</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="bg-accent/10 p-3 rounded-xl shrink-0">
                  <GraduationCap className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm leading-relaxed">
                    Based on your <strong>Calculus Quiz</strong> on Thursday and your <strong>Track Meet</strong> on Saturday, we suggest moving your heavy study block to Wednesday afternoon and focusing on active recovery Friday morning.
                  </p>
                  <Button variant="link" className="px-0 text-accent h-auto mt-2" asChild>
                    <Link href="/optimize" className="flex items-center">
                      Review Optimized Schedule <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm h-full">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Upcoming Agenda</CardTitle>
              <CardDescription>Your next 72 hours</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {upcomingEvents.map((event, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${event.type === 'academic' ? 'bg-blue-100 text-blue-600' : 'bg-cyan-100 text-cyan-600'}`}>
                        {event.type === 'academic' ? <GraduationCap className="h-4 w-4" /> : <Dumbbell className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.time}</p>
                      </div>
                    </div>
                    <Badge variant={event.priority === 'high' ? 'destructive' : 'secondary'} className="capitalize text-[10px] px-2 py-0">
                      {event.priority}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="p-4">
                <Button variant="outline" className="w-full text-xs" asChild>
                  <Link href="/academic">Manage All Tasks</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
