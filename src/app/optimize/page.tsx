"use client"

import { useState } from "react"
import { Sparkles, Brain, Clock, Loader2, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { suggestSmartSchedule } from "@/ai/flows/suggest-smart-schedule"
import { useToast } from "@/hooks/use-toast"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"

export default function SmartOptimizer() {
  const { user } = useUser()
  const db = useFirestore()
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [suggestion, setSuggestion] = useState<any>(null)
  const { toast } = useToast()

  const academicQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'academicTasks'), orderBy('dueDate', 'asc'));
  }, [db, user]);

  const trainingQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'athleticTrainingSessions'), orderBy('startTime', 'asc'));
  }, [db, user]);

  const { data: academicTasks } = useCollection(academicQuery);
  const { data: trainingSessions } = useCollection(trainingQuery);

  const handleOptimize = async () => {
    if (!user) {
      toast({
        title: "Auth Required",
        description: "Please sign in to use the neural optimizer.",
        variant: "destructive"
      });
      return;
    }

    setIsOptimizing(true);
    try {
      const input = {
        academicTasks: (academicTasks || []).map(t => ({
          description: `${t.title} (${t.subject})`,
          deadline: t.dueDate
        })),
        trainingSessions: (trainingSessions || []).map(s => ({
          description: s.title,
          duration: "90 minutes"
        })),
        personalAvailability: [
          { day: "Today", timeSlots: ["8:00 AM - 10:00 AM", "2:00 PM - 5:00 PM", "7:00 PM - 9:00 PM"] }
        ],
        currentDate: new Date().toISOString().split('T')[0]
      };
      
      const result = await suggestSmartSchedule(input);
      setSuggestion(result);
      toast({
        title: "Synchronization Complete",
        description: "Neural pathways updated with optimal schedule.",
      });
    } catch (error) {
      toast({
        title: "Optimization Offline",
        description: "Neural link failed. Please retry initialization.",
        variant: "destructive"
      });
    } finally {
      setIsOptimizing(false);
    }
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Sparkles className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-2xl font-bold mb-2">Neural Link Required</h2>
        <p className="text-muted-foreground">Sign in to access the Smart Schedule Optimizer.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-foreground flex items-center gap-3">
            <Sparkles className="h-10 w-10 text-accent" />
            NEURAL <span className="text-accent">OPTIMIZER</span>
          </h1>
          <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em] mt-2">Neural-Sync v4.0 Active</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <Card className="futuristic-card border-none">
            <CardHeader>
              <CardTitle className="text-xl font-bold italic">INPUT DATA NODES</CardTitle>
              <CardDescription>Active tasks detected in your system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h5 className="text-[10px] font-black text-accent uppercase tracking-widest">Academic Vectors</h5>
                <div className="space-y-2">
                  {academicTasks?.slice(0, 3).map((task) => (
                    <div key={task.id} className="p-3 bg-background/50 rounded-xl border border-border flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground truncate mr-2">{task.title}</span>
                      <Badge variant="outline" className="text-[9px] font-mono border-border">{task.dueDate}</Badge>
                    </div>
                  ))}
                  {(!academicTasks || academicTasks.length === 0) && (
                    <p className="text-xs text-muted-foreground italic">No academic data points.</p>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <h5 className="text-[10px] font-black text-primary uppercase tracking-widest">Athletic Vectors</h5>
                <div className="space-y-2">
                  {trainingSessions?.slice(0, 3).map((session) => (
                    <div key={session.id} className="p-3 bg-background/50 rounded-xl border border-border flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground truncate mr-2">{session.title}</span>
                      <Badge variant="outline" className="text-[9px] font-mono border-border">ACTIVE</Badge>
                    </div>
                  ))}
                  {(!trainingSessions || trainingSessions.length === 0) && (
                    <p className="text-xs text-muted-foreground italic">No athletic data points.</p>
                  )}
                </div>
              </div>

              <Button 
                onClick={handleOptimize} 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 rounded-2xl shadow-2xl shadow-primary/20 mt-4 italic"
                disabled={isOptimizing}
              >
                {isOptimizing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> SYNCHRONIZING...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-5 w-5" /> INITIALIZE NEURAL SYNC
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {suggestion ? (
            <Card className="futuristic-card border-none overflow-hidden h-full">
              <div className="bg-gradient-to-r from-accent/10 to-transparent p-8 border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-black italic text-foreground">OPTIMIZED_STREAM</h3>
                    <p className="text-[10px] font-mono text-accent uppercase tracking-widest mt-1">Peak Performance Protocol</p>
                  </div>
                  <Sparkles className="h-10 w-10 text-accent opacity-40 animate-pulse" />
                </div>
              </div>
              <CardContent className="p-8">
                <div className="mb-8 p-6 bg-background/50 rounded-2xl border border-border italic text-sm text-foreground/80 leading-relaxed">
                  <span className="text-accent font-black block mb-2 not-italic text-[10px] uppercase tracking-widest">AI RATIONALE:</span>
                  "{suggestion.rationale}"
                </div>
                <div className="space-y-4">
                  {suggestion.dailySchedule.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-6 items-start p-4 hover:bg-accent/5 rounded-2xl transition-all border-l-4 border-l-transparent hover:border-l-accent group">
                      <div className="text-[11px] font-mono text-muted-foreground w-24 pt-1 flex items-center gap-2">
                        <Clock className="h-3 w-3 text-accent" />
                        {item.startTime}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={`${item.type === 'academic' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30' : 'bg-accent/10 text-accent border-accent/30'} text-[9px] font-black uppercase tracking-tighter rounded-md`}>
                            {item.type}
                          </Badge>
                        </div>
                        <p className="text-lg font-bold text-foreground group-hover:text-accent transition-colors">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-10 border-accent/30 text-accent hover:bg-accent hover:text-accent-foreground font-black italic h-14 rounded-2xl group">
                  EXECUTE SCHEDULE COMMAND <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full min-h-[500px] border-2 border-dashed border-border rounded-[2rem] flex flex-col items-center justify-center text-center p-12 bg-background/20">
              <div className="bg-accent/10 p-10 rounded-full mb-6 border border-accent/20">
                <Brain className="h-16 w-16 text-accent animate-pulse" />
              </div>
              <h3 className="text-2xl font-black italic text-foreground mb-3">SYSTEMS IDLE</h3>
              <p className="text-muted-foreground max-w-xs mb-8 text-sm leading-relaxed">
                Awaiting input vectors. Run the neural optimizer to generate your peak performance schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}