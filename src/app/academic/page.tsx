
"use client"

import { useState } from "react"
import { Plus, Search, Filter, MoreVertical, CheckCircle, GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

export default function AcademicTasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Economics Research Paper', subject: 'Economics', date: '2024-06-15', status: 'pending', priority: 'high' },
    { id: 2, title: 'Calculus Problem Set 4', subject: 'Math', date: '2024-06-12', status: 'completed', priority: 'medium' },
    { id: 3, title: 'History Quiz Prep', subject: 'History', date: '2024-06-18', status: 'pending', priority: 'medium' },
    { id: 4, title: 'Physics Lab Report', subject: 'Physics', date: '2024-06-20', status: 'pending', priority: 'low' },
  ]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-accent" />
            Academic Manager
          </h1>
          <p className="text-muted-foreground">Track your assignments, papers, and exams.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-0">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search tasks..." className="pl-10" />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="mr-2 h-4 w-4" /> Filter
              </Button>
            </div>
          </div>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-transparent border-b rounded-none w-full justify-start h-auto p-0">
              <TabsTrigger value="all" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">All Tasks</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Pending</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 hover:bg-muted/20 transition-all group">
                <div className="flex items-center gap-4">
                  <Checkbox 
                    checked={task.status === 'completed'} 
                    onCheckedChange={() => {
                      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t))
                    }}
                  />
                  <div>
                    <h4 className={`font-semibold text-sm ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>{task.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] px-2 py-0 font-normal">{task.subject}</Badge>
                      <span className="text-[10px] text-muted-foreground">Due: {task.date}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge 
                    className={`text-[10px] uppercase font-bold px-2 py-0 ${
                      task.priority === 'high' ? 'bg-red-100 text-red-600 hover:bg-red-100' :
                      task.priority === 'medium' ? 'bg-amber-100 text-amber-600 hover:bg-amber-100' :
                      'bg-green-100 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {task.priority}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
