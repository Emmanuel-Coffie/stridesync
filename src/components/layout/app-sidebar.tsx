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
  useSidebar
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
  const { state, isMobile } = useSidebar()

  const handleLogout = async () => {
    await signOut(auth)
    toast({
      title: "Signed out",
      description: "Neural link terminated successfully.",
    });
    router.push('/')
  }

  const isCollapsed = state === "collapsed" && !isMobile

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r bg-sidebar/50 backdrop-blur-xl">
      <SidebarHeader className={`flex flex-row items-center gap-3 p-6 ${isCollapsed ? 'justify-center' : ''}`}>
        <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 shrink-0">
          <Zap className="size-5 fill-current" />
        </div>
        {!isCollapsed && (
          <div className="flex flex-col leading-none overflow-hidden animate-in fade-in duration-500">
            <span className="font-bold text-lg tracking-tighter text-foreground uppercase">Stride<span className="text-primary">Sync</span></span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">v2.5</span>
          </div>
        )}
      </SidebarHeader>
      
      <SidebarSeparator className="mx-4 opacity-50" />
      
      <SidebarContent className="px-3 py-6">
        <SidebarMenu className="gap-2">
          {mainNavItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.url}
                tooltip={item.title}
                className={`transition-all duration-200 h-11 rounded-xl px-4 ${
                  pathname === item.url 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "hover:bg-primary/10 hover:text-primary"
                }`}
              >
                <Link href={item.url}>
                  <item.icon className={`size-5 shrink-0`} />
                  {!isCollapsed && <span className="font-bold tracking-tight">{item.title}</span>}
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
          className="w-full h-11 rounded-xl bg-muted/50 hover:bg-muted border flex items-center justify-center"
        >
          {theme === 'dark' ? <Sun className="size-5 text-amber-500" /> : <Moon className="size-5 text-primary" />}
        </Button>

        <div className={`p-4 rounded-2xl border bg-card/50 flex flex-col gap-4 ${isCollapsed ? 'items-center p-2' : ''}`}>
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <Avatar className="h-10 w-10 border-2 border-primary/20 shrink-0">
              <AvatarImage src={user?.photoURL || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">{user?.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden animate-in fade-in">
                <span className="text-sm font-bold text-foreground truncate">{user?.displayName}</span>
                <span className="text-[10px] text-muted-foreground truncate uppercase font-bold tracking-tighter opacity-70">Athlete Profile</span>
              </div>
            )}
          </div>
          
          {!isCollapsed && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="w-full hover:text-destructive hover:bg-destructive/10 rounded-xl h-10 font-bold transition-all border-dashed"
            >
              <LogOut className="size-4 mr-2" />
              Sign Out
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
