"use client"

import { useState } from "react"
import { Dumbbell, Plus, MapPin, ChevronRight, Activity, Zap, AlertCircle, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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

  return (
    <div className="space-y-6 md:space-y-10 animate-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black font-headline text-foreground tracking-tight flex items-center gap-3 italic">
            <Dumbbell className="h-8 w-8 md:h-10 md:w-10 text-accent shrink-0" />
            ATHLETIC <span className="text-accent">PLANNER</span>
          </h1>
          <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest text-[10px] md:text-xs">Performance Optimization Node</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-black rounded-xl h-12 md:h-14 px-8 shadow-2xl shadow-accent/20 text-lg italic tracking-tighter">
              <Plus className="mr-2 h-6 w-6" /> DEPLOY_SESSION
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground w-[95vw] max-w-lg rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic text-accent tracking-widest uppercase">Protocol Configuration</DialogTitle>
            </DialogHeader>
            <div className="grid gap-5 py-4">
              <div className="grid gap-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Activity Identifier</Label>
                <Input 
                  placeholder="e.g. HIIT Sprint Session" 
                  value={newSession.title}
                  onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                  className="bg-background border-border h-12 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Session Protocol</Label>
                  <Select value={newSession.sessionType} onValueChange={(v) => setNewSession({...newSession, sessionType: v})}>
                    <SelectTrigger className="bg-background border-border h-12 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-foreground">
                      <SelectItem value="practice">Field Practice</SelectItem>
                      <SelectItem value="weights">Weight Training</SelectItem>
                      <SelectItem value="game">Match/Game</SelectItem>
                      <SelectItem value="recovery">Recovery Protocol</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deployment Zone</Label>
                  <Input 
                    placeholder="Location" 
                    value={newSession.location}
                    onChange={(e) => setNewSession({...newSession, location: e.target.value})}
                    className="bg-background border-border h-12 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Temporal Start</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.startTime}
                    onChange={(e) => setNewSession({...newSession, startTime: e.target.value})}
                    className="bg-background border-border h-12 rounded-xl"
                  />
                </div>
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Temporal End</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.endTime}
                    onChange={(e) => setNewSession({...newSession, endTime: e.target.value})}
                    className="bg-background border-border h-12 rounded-xl"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddSession} className="w-full bg-accent text-accent-foreground font-black italic h-14 rounded-xl text-lg">EXECUTE_INITIALIZATION</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="md:col-span-1 border-none futuristic-card bg-gradient-to-br from-primary to-primary/60 text-primary-foreground p-6 md:p-8">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 opacity-80">
              <Activity className="h-4 w-4" /> BIOMETRIC_LOAD
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-4xl md:text-5xl font-black italic tracking-tighter">14.2 <span className="text-xl font-normal opacity-60">HRS</span></div>
            <p className="text-[10px] font-mono opacity-80 mt-2 uppercase">System Capacity: 82%</p>
            <div className="h-3 w-full bg-white/10 rounded-full mt-6 overflow-hidden">
              <div className="h-full bg-accent neon-glow transition-all duration-1000" style={{ width: '82%' }} />
            </div>
          </CardContent>
        </Card>
        
        <div className="md:col-span-3 grid gap-4 sm:grid-cols-3">
          <Card className="border-none futuristic-card p-6 flex flex-col justify-between">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">RECOVERY_CYCLES</div>
            <div className="text-4xl font-black italic text-foreground">03</div>
            <div className="flex items-center text-accent text-[10px] mt-4 font-bold uppercase tracking-tighter">
              <Zap className="h-3 w-3 mr-1" /> OPTIMAL_STATUS
            </div>
          </Card>
          <Card className="border-none futuristic-card p-6 flex flex-col justify-between">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">MEAN_INTENSITY</div>
            <div className="text-4xl font-black italic text-foreground">MAX</div>
            <div className="text-muted-foreground text-[10px] mt-4 font-bold uppercase tracking-tighter italic">High Performance Window</div>
          </Card>
          <Card className="border-none futuristic-card p-6 flex flex-col justify-between">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-2 font-mono">NEXT_OBJECTIVE</div>
            <div className="text-4xl font-black italic text-foreground">FRI</div>
            <div className="text-accent text-[10px] mt-4 font-bold uppercase tracking-tighter italic">Peak Load Stream</div>
          </Card>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl md:text-2xl font-black italic text-foreground tracking-tight flex items-center gap-3">
          SESSION_LOG <div className="h-px flex-1 bg-border/50" />
        </h3>
        <div className="grid gap-4">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground font-mono animate-pulse uppercase tracking-widest text-xs">Scanning Session Database...</div>
          ) : !sessions || sessions.length === 0 ? (
            <div className="p-16 text-center text-muted-foreground font-mono italic bg-background/30 rounded-3xl border-2 border-dashed border-border/50">No training data detected in this cycle.</div>
          ) : (
            sessions.map((session) => (
              <Card key={session.id} className="border-none futuristic-card overflow-hidden group hover:translate-x-1 md:hover:translate-x-2 transition-all">
                <CardContent className="p-0 flex flex-col sm:flex-row sm:items-stretch">
                  <div className={`w-full h-1.5 sm:w-3 sm:h-auto shrink-0 ${
                    session.sessionType === 'weights' ? 'bg-blue-500' : 
                    session.sessionType === 'game' ? 'bg-destructive' : 
                    session.sessionType === 'recovery' ? 'bg-accent' : 'bg-primary'
                  } neon-glow shadow-lg`} />
                  <div className="p-5 md:p-6 flex-1 grid grid-cols-1 sm:grid-cols-4 items-center gap-4 sm:gap-6">
                    <div className="sm:col-span-2 space-y-2">
                      <div className="flex items-center gap-3">
                        <h4 className="text-lg md:text-xl font-black italic text-foreground group-hover:text-accent transition-colors truncate">{session.title}</h4>
                        <Badge variant="outline" className="bg-background/50 text-muted-foreground border-border text-[8px] md:text-[9px] font-mono tracking-tighter uppercase shrink-0">{session.sessionType}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                        <span className="flex items-center gap-2"><Calendar className="h-3 w-3 text-accent" /> {new Date(session.startTime).toLocaleDateString()}</span>
                        <span className="flex items-center gap-2"><Clock className="h-3 w-3 text-accent" /> {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="flex items-center gap-2"><MapPin className="h-3 w-3 text-accent" /> {session.location}</span>
                      </div>
                    </div>
                    <div className="flex justify-start sm:justify-center">
                      <Badge className="bg-accent/10 text-accent border border-accent/20 font-black italic tracking-widest px-4 py-1 rounded-full text-[10px]">
                        SYNCHRONIZED
                      </Badge>
                    </div>
                    <div className="flex justify-end gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteSession(session.id)}
                        className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <AlertCircle className="h-5 w-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-10 w-10 text-accent bg-accent/10 hover:bg-accent/20 hidden sm:flex">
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
