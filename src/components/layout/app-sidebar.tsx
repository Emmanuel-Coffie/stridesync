
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen,
  Calendar,
  Dumbbell,
  LayoutDashboard,
  Settings,
  Sparkles,
  User,
  Zap,
  LogOut,
  LogIn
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
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const mainNavItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Academic Tasks",
    url: "/academic",
    icon: BookOpen,
  },
  {
    title: "Training Planner",
    url: "/training",
    icon: Dumbbell,
  },
  {
    title: "Calendar View",
    url: "/calendar",
    icon: Calendar,
  },
  {
    title: "Smart Optimizer",
    url: "/optimize",
    icon: Sparkles,
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isUserLoading } = useUser()
  const auth = useAuth()

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider()
    try {
      await signInWithPopup(auth, provider)
    } catch (error) {
      console.error("Login failed", error)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    router.push('/')
  }

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r border-white/5 bg-sidebar">
      <SidebarHeader className="flex flex-row items-center gap-3 p-6">
        <div className="flex aspect-square size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground neon-glow">
          <Zap className="size-6 fill-current" />
        </div>
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-headline font-black text-xl tracking-tighter text-white">STRIDE<span className="text-accent">SYNC</span></span>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="bg-white/5 mx-4" />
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
                  ? "bg-white/10 text-accent border border-white/10 shadow-[0_0_15px_rgba(184,255,255,0.1)]" 
                  : "hover:bg-white/5 hover:text-white"
                }`}
              >
                <Link href={item.url}>
                  <item.icon className={`size-5 ${pathname === item.url ? "text-accent" : ""}`} />
                  <span className="font-medium">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="glass-panel rounded-2xl p-4 flex flex-col gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-accent/20">
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback className="bg-primary/20 text-primary">{user.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-bold text-white truncate">{user.displayName}</span>
                  <span className="text-[10px] text-muted-foreground truncate">{user.email}</span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg h-9"
              >
                <LogOut className="mr-2 size-4" />
                <span>Sign Out</span>
              </Button>
            </>
          ) : (
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-10 shadow-lg shadow-primary/20"
              onClick={handleLogin}
              disabled={isUserLoading}
            >
              <LogIn className="mr-2 size-4" />
              Sign In
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
