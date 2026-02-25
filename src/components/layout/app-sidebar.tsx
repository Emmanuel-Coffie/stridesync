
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
  LogIn,
  Apple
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
import { useUser, useAuth, useFirestore } from "@/firebase"
import { GoogleAuthProvider, OAuthProvider, signInWithPopup, signOut } from "firebase/auth"
import { doc, getDoc, serverTimestamp } from "firebase/firestore"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { useToast } from "@/hooks/use-toast"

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
  const db = useFirestore()
  const { toast } = useToast()

  const syncUserProfile = async (authUser: any) => {
    if (!db || !authUser) return;
    const userRef = doc(db, 'users', authUser.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      setDocumentNonBlocking(userRef, {
        id: authUser.uid,
        email: authUser.email || '',
        firstName: authUser.displayName?.split(' ')[0] || '',
        lastName: authUser.displayName?.split(' ').slice(1).join(' ') || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
  };

  const handleLogin = async (providerType: 'google' | 'apple') => {
    let provider;
    if (providerType === 'google') {
      provider = new GoogleAuthProvider();
    } else {
      provider = new OAuthProvider('apple.com');
    }

    try {
      const result = await signInWithPopup(auth, provider);
      await syncUserProfile(result.user);
      toast({
        title: "Synchronization Successful",
        description: `Welcome back, ${result.user.displayName}`,
      });
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        toast({
          variant: "destructive",
          title: "Provider Not Enabled",
          description: `The ${providerType} sign-in method is not enabled. Please enable it in the Firebase Console under Build > Authentication > Sign-in method.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: error.message || "An unexpected error occurred during authentication.",
        });
      }
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    toast({
      title: "Systems Offline",
      description: "User session terminated successfully.",
    });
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
        <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-3 mb-2">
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
            <div className="flex flex-col gap-2">
              <Button 
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-10 shadow-lg shadow-primary/20"
                onClick={() => handleLogin('google')}
                disabled={isUserLoading}
              >
                <LogIn className="mr-2 size-4" />
                Google Sign In
              </Button>
              <Button 
                className="w-full bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl h-10 border border-white/10"
                onClick={() => handleLogin('apple')}
                disabled={isUserLoading}
              >
                <Apple className="mr-2 size-4" />
                Apple Sign In
              </Button>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
