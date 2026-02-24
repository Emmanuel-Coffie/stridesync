
"use client"

import { useState } from "react"
import { Sparkles, Brain, Clock, CheckCircle2, Loader2, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { suggestSmartSchedule } from "@/ai/flows/suggest-smart-schedule"
import { useToast } from "@/hooks/use-toast"

export default function SmartOptimizer() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<any>(null)
  const { toast } = useToast()

  const handleOptimize = async () => {
    setIsLoading(true)
    try {
      // Mocking input data from current state (in a real app, this comes from a DB/State)
      const input = {
        academicTasks: [
          { description: "Macroeconomics Paper", deadline: "2024-06-15" },
          { description: "Calculus Quiz", deadline: "2024-06-12" }
        ],
        trainingSessions: [
          { description: "Elite Track Practice", duration: "1.5 hours" },
          { description: "Strength Training", duration: "1 hour" }
        ],
        personalAvailability: [
          { day: "Today", timeSlots: ["8:00 AM - 10:00 AM", "2:00 PM - 5:00 PM"] }
        ],
        currentDate: new Date().toISOString().split('T')[0]
      }
      
      const result = await suggestSmartSchedule(input)
      setSuggestion(result)
    } catch (error) {
      toast({
        title: "Optimization Failed",
        description: "We couldn't generate your schedule right now. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-accent" />
            Smart Schedule Optimizer
          </h1>
          <p className="text-muted-foreground">Leverage AI to perfectly balance your academic and athletic load.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Optimization Source</CardTitle>
              <CardDescription>Items considered for your smart schedule</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-muted-foreground uppercase">Academic Deadlines</h5>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 flex items-center justify-between">
                  <span className="text-sm font-medium">Macroeconomics Paper</span>
                  <Badge variant="outline" className="text-[10px]">Jun 15</Badge>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 flex items-center justify-between">
                  <span className="text-sm font-medium">Calculus Quiz</span>
                  <Badge variant="outline" className="text-[10px]">Jun 12</Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-muted-foreground uppercase">Athletic Load</h5>
                <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-100 flex items-center justify-between">
                  <span className="text-sm font-medium">Elite Track Practice</span>
                  <Badge variant="outline" className="text-[10px]">1.5h</Badge>
                </div>
                <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-100 flex items-center justify-between">
                  <span className="text-sm font-medium">Strength Training</span>
                  <Badge variant="outline" className="text-[10px]">1.0h</Badge>
                </div>
              </div>

              <Button 
                onClick={handleOptimize} 
                className="w-full bg-primary hover:bg-primary/90 mt-4 h-11"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Optimizing...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-4 w-4" /> Run Optimizer
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {suggestion ? (
            <Card className="border-none shadow-md overflow-hidden bg-white">
              <div className="bg-primary p-6 text-primary-foreground">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold font-headline">AI Suggested Schedule</h3>
                    <p className="text-sm opacity-80">Optimized for productivity and recovery</p>
                  </div>
                  <Sparkles className="h-8 w-8 opacity-40" />
                </div>
              </div>
              <CardContent className="p-6">
                <div className="mb-6 pb-6 border-b">
                  <h4 className="text-sm font-bold uppercase text-accent mb-2">Strategy Rationale</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    "{suggestion.rationale}"
                  </p>
                </div>
                <div className="space-y-4">
                  {suggestion.dailySchedule.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-4 items-start p-3 hover:bg-muted/30 rounded-lg transition-colors border-l-4 border-l-transparent hover:border-l-accent">
                      <div className="text-xs font-mono text-muted-foreground w-20 pt-1">
                        {item.startTime} - {item.endTime}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Badge className={`${item.type === 'academic' ? 'bg-blue-100 text-blue-700' : 'bg-cyan-100 text-cyan-700'} text-[10px] uppercase h-4 px-1.5`}>
                            {item.type}
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-8 border-accent text-accent hover:bg-accent hover:text-white group">
                  Apply to my Calendar <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full min-h-[400px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center p-8 bg-white/50">
              <div className="bg-accent/10 p-6 rounded-full mb-4">
                <Brain className="h-12 w-12 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-2">Awaiting Optimization</h3>
              <p className="text-muted-foreground max-w-sm mb-6">
                Click the 'Run Optimizer' button to analyze your current tasks and training load for the perfect daily plan.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
