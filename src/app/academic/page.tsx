
"use client"

import { useState } from "react"
import { Plus, Search, Filter, MoreVertical, GraduationCap, Calendar, Clock, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore"
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function AcademicTasks() {
  const { user } = useUser()
  const db = useFirestore()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', subject: '', priority: 'medium', dueDate: '' })

  const tasksQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'academicTasks'),
      orderBy('dueDate', 'asc')
    );
  }, [db, user]);

  const { data: tasks, isLoading } = useCollection(tasksQuery);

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

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <GraduationCap className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-2xl font-bold mb-2">Sign in to manage tasks</h2>
        <p className="text-muted-foreground">Keep track of your academic commitments in one place.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black font-headline text-white tracking-tight flex items-center gap-3">
            <GraduationCap className="h-10 w-10 text-accent" />
            ACADEMIC <span className="text-accent">MANAGER</span>
          </h1>
          <p className="text-muted-foreground">Strategize your assignments and deadlines.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-12 px-6 shadow-xl shadow-primary/20">
              <Plus className="mr-2 h-5 w-5" /> NEW TASK
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/5 text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic">DEPLOY NEW TASK</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Task Title</Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Physics Lab Report" 
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  className="bg-background border-white/10"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input 
                  id="subject" 
                  placeholder="e.g. Physics" 
                  value={newTask.subject}
                  onChange={(e) => setNewTask({...newTask, subject: e.target.value})}
                  className="bg-background border-white/10"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Priority</Label>
                  <Select value={newTask.priority} onValueChange={(v) => setNewTask({...newTask, priority: v})}>
                    <SelectTrigger className="bg-background border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/5 text-white">
                      <SelectItem value="high">High Intensity</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Due Date</Label>
                  <Input 
                    type="date" 
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                    className="bg-background border-white/10"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddTask} className="w-full bg-accent text-accent-foreground font-black">INITIALIZE TASK</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="futuristic-card border-none">
        <CardHeader className="pb-0">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Filter by command..." className="pl-10 bg-white/5 border-white/10 h-11" />
            </div>
          </div>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-transparent border-b border-white/10 rounded-none w-full justify-start h-auto p-0">
              <TabsTrigger value="all" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-8 py-4 font-bold uppercase tracking-widest text-xs">All Systems</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-8 py-4 font-bold uppercase tracking-widest text-xs">Active</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:bg-transparent px-8 py-4 font-bold uppercase tracking-widest text-xs">Archived</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-0">
              <div className="divide-y divide-white/5">
                {isLoading ? (
                  <div className="p-8 text-center text-muted-foreground animate-pulse">Syncing data stream...</div>
                ) : tasks?.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground italic">No active task profiles detected.</div>
                ) : (
                  tasks?.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-6 hover:bg-white/5 transition-all group border-l-4 border-l-transparent hover:border-l-accent">
                      <div className="flex items-center gap-6">
                        <Checkbox 
                          checked={task.status === 'completed'} 
                          onCheckedChange={() => toggleTaskStatus(task.id, task.status)}
                          className="h-6 w-6 rounded-md border-white/20 data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
                        />
                        <div>
                          <h4 className={`text-lg font-bold ${task.status === 'completed' ? 'line-through text-muted-foreground opacity-50' : 'text-white'}`}>
                            {task.title}
                          </h4>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="outline" className="bg-white/5 text-[10px] uppercase font-black tracking-widest px-2 py-0.5 border-white/10 text-accent">
                              {task.subject}
                            </Badge>
                            <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="h-3 w-3" /> {task.dueDate}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge 
                          className={`text-[10px] uppercase font-black px-3 py-1 rounded-md tracking-tighter ${
                            task.priority === 'high' ? 'bg-destructive/20 text-destructive border border-destructive/30' :
                            task.priority === 'medium' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                            'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          }`}
                        >
                          {task.priority} INTENSITY
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteTask(task.id)}
                          className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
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
