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
    if (!user) return;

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

  return (
    <div className="space-y-6 md:space-y-10 animate-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black italic tracking-tighter text-foreground flex items-center gap-3">
            <Sparkles className="h-8 w-8 md:h-10 md:w-10 text-accent" />
            NEURAL <span className="text-accent">OPTIMIZER</span>
          </h1>
          <p className="text-muted-foreground font-mono text-[9px] md:text-[10px] uppercase tracking-[0.2em]">Neural-Sync v4.0 Active</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <Card className="futuristic-card border-none">
            <CardHeader className="p-6">
              <CardTitle className="text-lg md:text-xl font-black italic uppercase tracking-tight">INPUT_VECTORS</CardTitle>
              <CardDescription className="text-xs">Active data nodes detected</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 p-6 pt-0">
              <div className="space-y-3">
                <h5 className="text-[10px] font-black text-accent uppercase tracking-[0.2em] italic">Academic Nodes</h5>
                <div className="space-y-2">
                  {academicTasks?.slice(0, 3).map((task) => (
                    <div key={task.id} className="p-3 bg-background/40 rounded-xl border border-border/50 flex items-center justify-between group hover:border-accent/30 transition-all">
                      <span className="text-xs font-bold text-foreground truncate mr-2 group-hover:text-accent transition-colors">{task.title}</span>
                      <Badge variant="outline" className="text-[8px] font-mono border-border shrink-0">{task.dueDate.split('-').slice(1).join('/')}</Badge>
                    </div>
                  ))}
                  {(!academicTasks || academicTasks.length === 0) && (
                    <p className="text-xs text-muted-foreground italic font-medium px-2">No academic data points.</p>
                  )}
                </div>
              </div>
              
              <div className="space-y-3">
                <h5 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] italic">Athletic Nodes</h5>
                <div className="space-y-2">
                  {trainingSessions?.slice(0, 3).map((session) => (
                    <div key={session.id} className="p-3 bg-background/40 rounded-xl border border-border/50 flex items-center justify-between group hover:border-primary/30 transition-all">
                      <span className="text-xs font-bold text-foreground truncate mr-2 group-hover:text-primary transition-colors">{session.title}</span>
                      <Badge variant="outline" className="text-[8px] font-mono border-border shrink-0 uppercase tracking-tighter">Active</Badge>
                    </div>
                  ))}
                  {(!trainingSessions || trainingSessions.length === 0) && (
                    <p className="text-xs text-muted-foreground italic font-medium px-2">No athletic data points.</p>
                  )}
                </div>
              </div>

              <Button 
                onClick={handleOptimize} 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 md:h-16 rounded-2xl shadow-2xl shadow-primary/20 mt-4 italic text-lg tracking-tight group"
                disabled={isOptimizing}
              >
                {isOptimizing ? (
                  <>
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" /> SYNCHRONIZING...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-6 w-6 group-hover:scale-110 transition-transform" /> INITIALIZE_SYNC
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {suggestion ? (
            <Card className="futuristic-card border-none overflow-hidden h-full animate-in slide-in-from-right-4 duration-500">
              <div className="bg-gradient-to-r from-accent/10 to-transparent p-6 md:p-8 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl md:text-2xl font-black italic text-foreground uppercase tracking-tight">OPTIMIZED_STREAM</h3>
                    <p className="text-[9px] md:text-[10px] font-mono text-accent uppercase tracking-[0.2em] mt-1">Peak Performance Protocol</p>
                  </div>
                  <Sparkles className="h-8 w-8 md:h-10 md:w-10 text-accent opacity-40 animate-pulse hidden sm:block" />
                </div>
              </div>
              <CardContent className="p-6 md:p-8 space-y-8">
                <div className="p-5 md:p-6 bg-background/40 rounded-2xl border border-border/50 italic text-sm text-foreground/90 leading-relaxed relative">
                  <div className="absolute top-0 left-6 -translate-y-1/2 bg-accent text-accent-foreground px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest">Neural Rationale</div>
                  "{suggestion.rationale}"
                </div>
                <div className="space-y-4">
                  {suggestion.dailySchedule.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-4 md:gap-6 items-start p-4 hover:bg-accent/5 rounded-2xl transition-all border-l-4 border-l-transparent hover:border-l-accent group">
                      <div className="text-[10px] font-mono text-muted-foreground w-20 md:w-24 pt-1 flex items-center gap-2 shrink-0">
                        <Clock className="h-3 w-3 text-accent" />
                        {item.startTime}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Badge className={`${item.type === 'academic' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30' : 'bg-accent/10 text-accent border-accent/30'} text-[8px] font-black uppercase tracking-widest rounded-md mb-2`}>
                          {item.type}
                        </Badge>
                        <p className="text-base md:text-lg font-bold text-foreground group-hover:text-accent transition-colors truncate">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4 md:mt-8 bg-accent/10 border border-accent/30 text-accent hover:bg-accent hover:text-accent-foreground font-black italic h-14 md:h-16 rounded-2xl group transition-all text-lg tracking-tight">
                  EXECUTE_COMMAND <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full min-h-[400px] md:min-h-[500px] border-2 border-dashed border-border/50 rounded-[2rem] flex flex-col items-center justify-center text-center p-8 md:p-12 bg-background/10 backdrop-blur-sm">
              <div className="bg-accent/5 p-8 md:p-10 rounded-full mb-6 border border-accent/10 shadow-inner">
                <Brain className="h-12 w-12 md:h-16 md:w-16 text-accent/60 animate-pulse" />
              </div>
              <h3 className="text-xl md:text-2xl font-black italic text-foreground mb-3 uppercase tracking-tight">Systems_Idle</h3>
              <p className="text-muted-foreground max-w-xs mb-8 text-sm md:text-base leading-relaxed font-medium">
                Neural Link awaiting data vectors. Initialize optimization sequence to generate peak schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
