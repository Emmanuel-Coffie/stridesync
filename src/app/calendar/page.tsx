
"use client"

import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Dumbbell, CalendarDays, Clock } from "lucide-react"
import { useState } from "react"

export default function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const events = [
    { title: 'Training: HIIT', time: '08:00 AM', type: 'training' },
    { title: 'Class: Statistics', time: '10:00 AM', type: 'academic' },
    { title: 'Study: Group Project', time: '02:00 PM', type: 'academic' },
    { title: 'Practice: Field', time: '05:00 PM', type: 'training' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <CalendarDays className="h-8 w-8 text-accent" />
            StrideSync Calendar
          </h1>
          <p className="text-muted-foreground">Your unified view of academic and athletic commitments.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-none shadow-sm flex flex-col items-center justify-center p-6 bg-white">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border-none w-full"
            classNames={{
              day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
              day_today: "bg-accent/20 text-accent font-bold",
            }}
          />
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none shadow-sm h-full">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent" />
                Schedule for {date?.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              </CardTitle>
              <CardDescription>4 activities planned</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {events.map((event, idx) => (
                  <div key={idx} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div className="text-xs font-mono text-muted-foreground w-16 shrink-0">{event.time}</div>
                    <div className={`w-1 h-10 rounded-full ${event.type === 'academic' ? 'bg-blue-500' : 'bg-accent'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {event.type === 'academic' ? <GraduationCap className="h-3 w-3 text-blue-500" /> : <Dumbbell className="h-3 w-3 text-accent" />}
                        <span className="text-sm font-semibold">{event.title}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-accent/5 mt-4 rounded-b-lg border-t">
                <h5 className="text-xs font-bold uppercase text-accent mb-2">Daily Summary</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Today is heavily balanced towards athletics in the afternoon. Ensure you complete your reading for Statistics before practice to avoid late-night fatigue.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
