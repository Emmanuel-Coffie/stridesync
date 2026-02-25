"use client"

import { useState } from "react"
import { Plus, Search, GraduationCap, Calendar, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/checkbox"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore"
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox as CustomCheckbox } from "@/components/ui/checkbox"

export default function AcademicTasks() {
  const { user } = useUser()
  const db = useFirestore()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', subject: '', priority: 'medium', dueDate: '' })
  const [searchQuery, setSearchQuery] = useState('')

  const tasksQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'academicTasks'),
      orderBy('dueDate', 'asc')
    );
  }, [db, user]);

  const { data: tasks, isLoading } = useCollection(tasksQuery);

  const filteredTasks = tasks?.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddTask = () => {
    if (!user || !db || !newTask.title) return;
    
    const colRef = collection(db, 'users', user.uid, 'academicTasks');
    addDocumentNonBlocking(colRef, {
      ...newTask,
      userId: user.uid,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    setNewTask({ title: '', subject: '', priority: 'medium', dueDate: '' });
    setIsDialogOpen(false);
  };

  const toggleTaskStatus = (taskId: string, currentStatus: string) => {
    if (!user || !db) return;
    const docRef = doc(db, 'users', user.uid, 'academicTasks', taskId);
    updateDocumentNonBlocking(docRef, {
      status: currentStatus === 'completed' ? 'pending' : 'completed',
      updatedAt: serverTimestamp(),
    });
  };

  const deleteTask = (taskId: string) => {
    if (!user || !db) return;
    const docRef = doc(db, 'users', user.uid, 'academicTasks', taskId);
    deleteDocumentNonBlocking(docRef);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black font-headline text-foreground tracking-tight flex items-center gap-3 italic">
            <GraduationCap className="h-8 w-8 md:h-10 md:w-10 text-accent shrink-0" />
            ACADEMIC <span className="text-accent">MANAGER</span>
          </h1>
          <p className="text-sm text-muted-foreground font-medium">Strategize your assignment load and performance cycles.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-black rounded-xl h-12 md:h-14 px-8 shadow-xl shadow-primary/20 text-lg italic tracking-tight">
              <Plus className="mr-2 h-5 w-5" /> NEW_TASK
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground w-[95vw] max-w-lg rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic uppercase tracking-widest text-accent">Initialize Task</DialogTitle>
            </DialogHeader>
            <div className="grid gap-5 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Objective Identifier</Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Physics Lab Report" 
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  className="bg-background border-border h-12 rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Domain</Label>
                <Input 
                  id="subject" 
                  placeholder="e.g. Theoretical Physics" 
                  value={newTask.subject}
                  onChange={(e) => setNewTask({...newTask, subject: e.target.value})}
                  className="bg-background border-border h-12 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intensity Profile</Label>
                  <Select value={newTask.priority} onValueChange={(v) => setNewTask({...newTask, priority: v})}>
                    <SelectTrigger className="bg-background border-border h-12 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-foreground">
                      <SelectItem value="high">High Intensity</SelectItem>
                      <SelectItem value="medium">Standard Load</SelectItem>
                      <SelectItem value="low">Low Impact</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Temporal Deadline</Label>
                  <Input 
                    type="date" 
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                    className="bg-background border-border h-12 rounded-xl"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddTask} className="w-full bg-accent text-accent-foreground font-black italic h-14 rounded-xl text-lg">DEPLOY OBJECTIVE</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="futuristic-card border-none overflow-hidden">
        <CardHeader className="p-4 md:p-6 pb-0">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Filter by command..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background/50 border-border h-11 rounded-xl" 
              />
            </div>
          </div>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-transparent border-b border-border rounded-none w-full justify-start h-auto p-0 flex-wrap">
              <TabsTrigger value="all" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-6 py-4 font-black uppercase tracking-widest text-[10px]">ALL_SYSTEMS</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-6 py-4 font-black uppercase tracking-widest text-[10px]">ACTIVE</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-6 py-4 font-black uppercase tracking-widest text-[10px]">ARCHIVED</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-0">
              <div className="divide-y divide-border overflow-x-hidden">
                {isLoading ? (
                  <div className="p-12 text-center text-muted-foreground animate-pulse font-mono text-xs uppercase">Syncing Data Stream...</div>
                ) : !filteredTasks || filteredTasks.length === 0 ? (
                  <div className="p-16 text-center text-muted-foreground italic font-medium">No active task profiles detected.</div>
                ) : (
                  filteredTasks.map((task) => (
                    <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 md:p-6 hover:bg-accent/5 transition-all group border-l-4 border-l-transparent hover:border-l-accent gap-4">
                      <div className="flex items-start sm:items-center gap-4 md:gap-6">
                        <CustomCheckbox 
                          checked={task.status === 'completed'} 
                          onCheckedChange={() => toggleTaskStatus(task.id, task.status)}
                          className="h-6 w-6 rounded-md border-border data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground shrink-0 mt-1 sm:mt-0"
                        />
                        <div className="min-w-0">
                          <h4 className={`text-base md:text-lg font-bold truncate ${task.status === 'completed' ? 'line-through text-muted-foreground opacity-50' : 'text-foreground'}`}>
                            {task.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5">
                            <Badge variant="outline" className="bg-background/50 text-[9px] uppercase font-black tracking-widest px-2 py-0.5 border-border text-accent truncate">
                              {task.subject}
                            </Badge>
                            <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1.5 whitespace-nowrap">
                              <Calendar className="h-3 w-3" /> {task.dueDate}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-4 pl-10 sm:pl-0">
                        <Badge 
                          className={`text-[9px] uppercase font-black px-3 py-1 rounded-md tracking-tighter whitespace-nowrap ${
                            task.priority === 'high' ? 'bg-destructive/20 text-destructive border border-destructive/30 shadow-[0_0_10px_rgba(var(--destructive),0.1)]' :
                            task.priority === 'medium' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                            'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          }`}
                        >
                          {task.priority} LOAD
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteTask(task.id)}
                          className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                        >
                          <AlertCircle className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardHeader>
      </Card>
    </div>
  );
}
