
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

  // Calculate real training hours
  const totalTrainingMinutes = (sessions || []).reduce((acc, session) => {
    if (session.startTime && session.endTime) {
      const start = new Date(session.startTime).getTime();
      const end = new Date(session.endTime).getTime();
      return acc + Math.max(0, (end - start) / (1000 * 60));
    }
    return acc;
  }, 0);
  const totalTrainingHours = (totalTrainingMinutes / 60).toFixed(1);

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
    <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tighter flex items-center gap-3 italic">
            <Dumbbell className="h-8 w-8 md:h-12 md:w-12 text-accent shrink-0" />
            ATHLETIC <span className="text-accent">PLANNER</span>
          </h1>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Command Center / Training Cycles</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full h-14 px-10 shadow-xl shadow-primary/20 text-lg transition-all hover:scale-105">
              <Plus className="mr-2 h-6 w-6" /> Schedule Session
            </Button>
          </DialogTrigger>
          <DialogContent className="premium-card text-foreground w-[95vw] max-w-lg rounded-3xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic text-primary tracking-tight uppercase">Configure Protocol</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Activity Name</Label>
                <Input 
                  placeholder="e.g. Morning Sprint Drills" 
                  value={newSession.title}
                  onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                  className="bg-muted/50 border-none h-14 rounded-2xl px-6 focus-visible:ring-primary/20"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Type</Label>
                  <Select value={newSession.sessionType} onValueChange={(v) => setNewSession({...newSession, sessionType: v})}>
                    <SelectTrigger className="bg-muted/50 border-none h-14 rounded-2xl px-6">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="practice">Field Practice</SelectItem>
                      <SelectItem value="weights">Weight Training</SelectItem>
                      <SelectItem value="game">Match/Game</SelectItem>
                      <SelectItem value="recovery">Recovery Protocol</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Location</Label>
                  <Input 
                    placeholder="e.g. Varsity Field" 
                    value={newSession.location}
                    onChange={(e) => setNewSession({...newSession, location: e.target.value})}
                    className="bg-muted/50 border-none h-14 rounded-2xl px-6"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Start Time</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.startTime}
                    onChange={(e) => setNewSession({...newSession, startTime: e.target.value})}
                    className="bg-muted/50 border-none h-14 rounded-2xl px-6"
                  />
                </div>
                <div className="grid gap-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">End Time</Label>
                  <Input 
                    type="datetime-local" 
                    value={newSession.endTime}
                    onChange={(e) => setNewSession({...newSession, endTime: e.target.value})}
                    className="bg-muted/50 border-none h-14 rounded-2xl px-6"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddSession} className="w-full bg-primary text-primary-foreground font-black h-16 rounded-2xl text-xl shadow-lg shadow-primary/20">Initialize Protocol</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-8 md:grid-cols-4">
        <Card className="md:col-span-1 border-none premium-card bg-primary text-primary-foreground p-8 flex flex-col justify-between shadow-2xl shadow-primary/30">
          <CardHeader className="p-0 mb-8">
            <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 opacity-80">
              <Activity className="h-4 w-4" /> BIOMETRIC_LOAD
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-5xl font-black italic tracking-tighter">{totalTrainingHours} <span className="text-xl font-normal opacity-60 uppercase">HRS</span></div>
            <p className="text-[10px] font-medium opacity-80 mt-3 uppercase tracking-wider">Accumulated this cycle</p>
            <div className="h-3 w-full bg-white/20 rounded-full mt-8 overflow-hidden">
              <div className="h-full bg-white transition-all duration-1000" style={{ width: `${Math.min(100, parseFloat(totalTrainingHours) * 5)}%` }} />
            </div>
          </CardContent>
        </Card>
        
        <div className="md:col-span-3 grid gap-6 sm:grid-cols-3">
          <Card className="premium-card p-8 flex flex-col justify-between hover:border-accent/30 transition-all">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-4">RECOVERY_STATUS</div>
            <div className="text-5xl font-black italic text-foreground tracking-tighter">03</div>
            <div className="flex items-center text-accent text-[10px] mt-6 font-bold uppercase tracking-tight">
              <Zap className="h-3 w-3 mr-1 fill-current" /> Optimal Bio-Stream
            </div>
          </Card>
          <Card className="premium-card p-8 flex flex-col justify-between hover:border-primary/30 transition-all">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-4">MEAN_INTENSITY</div>
            <div className="text-5xl font-black italic text-foreground tracking-tighter">MAX</div>
            <div className="text-muted-foreground text-[10px] mt-6 font-bold uppercase tracking-tight italic">Performance Window: Peak</div>
          </Card>
          <Card className="premium-card p-8 flex flex-col justify-between hover:border-accent/30 transition-all">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-4">UPCOMING_PEAK</div>
            <div className="text-5xl font-black italic text-foreground tracking-tighter">FRI</div>
            <div className="text-accent text-[10px] mt-6 font-bold uppercase tracking-tight italic">Estimated High-Load Phase</div>
          </Card>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <h3 className="text-2xl font-black italic text-foreground tracking-tight uppercase">Scheduled Streams</h3>
          <div className="h-px flex-1 bg-border/50" />
        </div>
        <div className="grid gap-6">
          {isLoading ? (
            <div className="p-20 text-center text-muted-foreground font-medium animate-pulse uppercase tracking-widest text-xs">Syncing Performance Data...</div>
          ) : !sessions || sessions.length === 0 ? (
            <div className="p-24 text-center text-muted-foreground font-medium italic bg-muted/20 rounded-[2.5rem] border-2 border-dashed border-border/50">No training vectors detected in current workspace.</div>
          ) : (
            sessions.map((session) => (
              <Card key={session.id} className="premium-card overflow-hidden group hover:scale-[1.01] transition-all duration-300">
                <CardContent className="p-0 flex flex-col sm:flex-row sm:items-stretch">
                  <div className={`w-full h-2 sm:w-4 sm:h-auto shrink-0 ${
                    session.sessionType === 'weights' ? 'bg-blue-500' : 
                    session.sessionType === 'game' ? 'bg-destructive' : 
                    session.sessionType === 'recovery' ? 'bg-accent' : 'bg-primary'
                  }`} />
                  <div className="p-6 md:p-8 flex-1 grid grid-cols-1 sm:grid-cols-4 items-center gap-6">
                    <div className="sm:col-span-2 space-y-3">
                      <div className="flex items-center gap-4">
                        <h4 className="text-xl md:text-2xl font-black italic text-foreground truncate uppercase tracking-tight">{session.title}</h4>
                        <Badge variant="secondary" className="bg-muted text-muted-foreground text-[9px] font-bold tracking-widest uppercase px-2 shrink-0">{session.sessionType}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-accent" /> {new Date(session.startTime).toLocaleDateString()}</span>
                        <span className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-accent" /> {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-accent" /> {session.location}</span>
                      </div>
                    </div>
                    <div className="flex justify-start sm:justify-center">
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-bold italic tracking-widest px-6 py-2 rounded-full text-[10px]">
                        SYNCHRONIZED
                      </Badge>
                    </div>
                    <div className="flex justify-end gap-3 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteSession(session.id)}
                        className="h-12 w-12 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2xl"
                      >
                        <AlertCircle className="h-6 w-6" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-12 w-12 text-primary bg-primary/5 hover:bg-primary/10 rounded-2xl hidden sm:flex">
                        <ChevronRight className="h-6 w-6" />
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
