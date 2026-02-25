
"use client"

import { useState } from "react"
import { Dumbbell, Plus, Timer, MapPin, ChevronRight, Activity, Zap, AlertCircle, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore"
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function TrainingPlanner() {
  const { user } = useUser()
  const db = useFirestore()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newSession, setNewSession] = useState({ 
    title: '', 
    sessionType: 'practice', 
    startTime: '', 
    endTime: '', 
    location: '', 
    notes: '' 
  })

  const sessionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'athleticTrainingSessions'),
      orderBy('startTime', 'asc')
    );
  }, [db, user]);

  const { data: sessions, isLoading } = useCollection(sessionsQuery);

  const handleAddSession = () => {
    if (!user || !db || !newSession.title) return;
    
    const colRef = collection(db, 'users', user.uid, 'athleticTrainingSessions');
    addDocumentNonBlocking(colRef, {
      ...newSession,
      userId: user.uid,
      status: 'scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    setNewSession({ title: '', sessionType: 'practice', startTime: '', endTime: '', location: '', notes: '' });
    setIsDialogOpen(false);
  };

  const deleteSession = (sessionId: string) => {
    if (!user || !db) return;
    const docRef = doc(db, 'users', user.uid, 'athleticTrainingSessions', sessionId);
    deleteDocumentNonBlocking(docRef);
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Dumbbell className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-2xl font-bold mb-2">Initialize Training Log</h2>
        <p className="text-muted-foreground">Sign in to track your performance and sessions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black font-headline text-white tracking-tight flex items-center gap-3 italic">
            <Dumbbell className="h-10 w-10 text-accent" />
            ATHLETIC <span className="text-accent">PLANNER</span>
          </h1>
          <p className="text-muted-foreground font-mono text-xs uppercase tracking-[0.2em] mt-2">Performance Optimization Node</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-black rounded-xl h-14 px-8 shadow-2xl shadow-accent/20 text-lg italic tracking-tighter">
              <Plus className="mr-2 h-6 w-6" /> DEPLOY SESSION
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/5 text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic text-accent tracking-widest uppercase">New Session Protocol</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label>Activity ID</Label>
                <Input 
                  placeholder="e.g. HIIT Sprint Session" 
                  value={newSession.title}
                  onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                  className="bg-background border-white/10 h-12"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Protocol Type</Label>
                  <Select value={newSession.sessionType} onValueChange={(v) => setNewSession({...newSession, sessionType: v})}>
                    <SelectTrigger className="bg-background border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/5 text-white">
                      <SelectItem value="practice">Field Practice</SelectItem>
                      <SelectItem value="weights">Weight Training</SelectItem>
                      <SelectItem value="game">Match/Game</SelectItem>
                      <SelectItem value="recovery">Recovery Protocol</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Deployment Zone</Label>
                  <Input 
                    placeholder="Location" 
                    value={newSession.location}
                    onChange={(e) => setNewSession({...newSession, location: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Start Delta</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.startTime}
                    onChange={(e) => setNewSession({...newSession, startTime: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>End Delta</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.endTime}
                    onChange={(e) => setNewSession({...newSession, endTime: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddSession} className="w-full bg-accent text-accent-foreground font-black italic h-12">EXECUTE INITIALIZATION</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-8 md:grid-cols-4">
        <Card className="md:col-span-1 border-none futuristic-card bg-gradient-to-br from-primary to-primary/40 text-white p-8">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 opacity-80">
              <Activity className="h-4 w-4" /> BIOMETRIC_LOAD
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-5xl font-black italic tracking-tighter">14.2 <span className="text-xl font-normal opacity-60">HRS</span></div>
            <p className="text-[10px] font-mono opacity-80 mt-2 uppercase">System Capacity: 82%</p>
            <div className="h-3 w-full bg-white/10 rounded-full mt-6 overflow-hidden">
              <div className="h-full bg-accent neon-glow" style={{ width: '82%' }} />
            </div>
          </CardContent>
        </Card>
        
        <div className="md:col-span-3 grid gap-6 sm:grid-cols-3">
          <Card className="border-none futuristic-card p-6">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">Recovery Cycles</div>
            <div className="text-4xl font-black italic text-white">03</div>
            <div className="flex items-center text-accent text-[10px] mt-4 font-bold uppercase tracking-tighter">
              <Zap className="h-3 w-3 mr-1" /> OPTIMAL_STATUS
            </div>
          </Card>
          <Card className="border-none futuristic-card p-6">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">Mean Intensity</div>
            <div className="text-4xl font-black italic text-white">MAX</div>
            <div className="text-muted-foreground text-[10px] mt-4 font-bold uppercase tracking-tighter italic">High Performance Window</div>
          </Card>
          <Card className="border-none futuristic-card p-6">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">Next Objective</div>
            <div className="text-4xl font-black italic text-white">SAT</div>
            <div className="text-accent text-[10px] mt-4 font-bold uppercase tracking-tighter italic">72:00 Remaining</div>
          </Card>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-2xl font-black italic text-white tracking-tight flex items-center gap-3">
          SESSION_LOG <div className="h-px flex-1 bg-white/5" />
        </h3>
        <div className="grid gap-4">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground font-mono animate-pulse uppercase tracking-widest">Scanning session database...</div>
          ) : sessions?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground font-mono italic bg-white/5 rounded-3xl">No training data detected in this cycle.</div>
          ) : (
            sessions?.map((session) => (
              <Card key={session.id} className="border-none futuristic-card overflow-hidden group hover:translate-x-2 transition-all">
                <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center">
                  <div className={`w-3 self-stretch ${
                    session.sessionType === 'weights' ? 'bg-blue-500' : 
                    session.sessionType === 'game' ? 'bg-destructive' : 
                    session.sessionType === 'recovery' ? 'bg-accent' : 'bg-primary'
                  } neon-glow shadow-lg shadow-white/5`} />
                  <div className="p-6 flex-1 grid sm:grid-cols-4 items-center gap-6">
                    <div className="sm:col-span-2">
                      <div className="flex items-center gap-3">
                        <h4 className="text-xl font-black italic text-white group-hover:text-accent transition-colors">{session.title}</h4>
                        <Badge variant="outline" className="bg-white/5 text-white/40 border-white/10 text-[9px] font-mono tracking-tighter uppercase">{session.sessionType}</Badge>
                      </div>
                      <div className="flex items-center gap-6 mt-3 text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                        <span className="flex items-center gap-2"><Calendar className="h-3 w-3 text-accent" /> {new Date(session.startTime).toLocaleString()}</span>
                        <span className="flex items-center gap-2"><MapPin className="h-3 w-3 text-accent" /> {session.location}</span>
                      </div>
                    </div>
                    <div className="flex justify-center">
                      <Badge className="bg-white/5 text-accent border border-accent/20 font-black italic tracking-widest px-4 py-1">
                        CONFIRMED
                      </Badge>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteSession(session.id)}
                        className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <AlertCircle className="h-5 w-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-10 w-10 text-accent bg-accent/10 hover:bg-accent/20">
                        <ChevronRight className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
