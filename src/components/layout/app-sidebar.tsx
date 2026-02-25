
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen,
  Calendar,
  Dumbbell,
  LayoutDashboard,
  Sparkles,
  Zap,
  LogOut,
  Sun,
  Moon
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { useUser, useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

const mainNavItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Academic Tasks", url: "/academic", icon: BookOpen },
  { title: "Training Planner", url: "/training", icon: Dumbbell },
  { title: "Calendar View", url: "/calendar", icon: Calendar },
  { title: "Smart Optimizer", url: "/optimize", icon: Sparkles },
]

interface AppSidebarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function AppSidebar({ theme, onToggleTheme }: AppSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useUser()
  const auth = useAuth()
  const { toast } = useToast()

  const handleLogout = async () => {
    await signOut(auth)
    toast({
      title: "Systems Offline",
      description: "User session terminated successfully.",
    });
    router.push('/')
  }

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarHeader className="flex flex-row items-center gap-3 p-6">
        <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20">
          <Zap className="size-6 fill-current" />
        </div>
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-headline font-black text-xl tracking-tighter text-foreground">STRIDE<span className="text-accent">SYNC</span></span>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="bg-border mx-4" />
      <SidebarContent>
        <SidebarMenu className="px-4 py-6 gap-2">
          {mainNavItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.url}
                tooltip={item.title}
                className={`transition-all duration-300 h-12 rounded-xl px-4 ${
                  pathname === item.url 
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.1)]" 
                  : "hover:bg-accent/5 hover:text-accent"
                }`}
              >
                <Link href={item.url}>
                  <item.icon className={`size-5 ${pathname === item.url ? "text-primary" : ""}`} />
                  <span className="font-medium">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleTheme}
          className="w-full h-12 rounded-xl bg-muted/50 hover:bg-muted border border-border"
        >
          {theme === 'dark' ? <Sun className="size-5 text-amber-500" /> : <Moon className="size-5 text-primary" />}
        </Button>

        <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3 mb-2">
            <Avatar className="h-10 w-10 border-2 border-accent/20">
              <AvatarImage src={user?.photoURL || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary font-bold">{user?.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold text-foreground truncate">{user?.displayName}</span>
              <span className="text-[10px] text-muted-foreground truncate uppercase font-mono">{user?.email?.split('@')[0]}</span>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLogout}
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg h-9 font-bold italic"
          >
            <LogOut className="mr-2 size-4" />
            <span>TERMINATE_SYNC</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
