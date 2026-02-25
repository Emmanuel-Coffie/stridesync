'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, Sparkles, Trophy, GraduationCap, ShieldCheck, ArrowRight, Sun, Moon } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

export function AppContent({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('stride-theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = systemPrefersDark ? 'dark' : 'light';
      setTheme(initialTheme);
      document.documentElement.classList.toggle('dark', systemPrefersDark);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('stride-theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      const result = await signInWithPopup(auth, provider);
      const authUser = result.user;
      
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

      toast({
        title: "Link Established",
        description: `Successfully signed in as ${authUser.displayName}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Neural Link Error",
        description: error.message || "Authentication failed.",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (!mounted) return null;

  // Silent initialization logic - no loading state icons per user request
  if (isUserLoading) return null;

  if (!user) {
    return (
      <div className="h-screen w-full bg-background relative flex flex-col items-center overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute inset-0 hero-gradient pointer-events-none opacity-40 z-0" />
        
        {/* Top Right Actions */}
        <div className="absolute top-6 right-6 z-30">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            className="rounded-full bg-card/30 backdrop-blur-md border border-border/50 hover:bg-card/50"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-primary" />}
          </Button>
        </div>

        {/* Cinematic Max Width Container */}
        <div className="flex-1 w-full max-w-7xl px-6 flex flex-col items-center justify-center gap-6 md:gap-8 z-10 animate-in fade-in duration-700">
          
          {/* Logo & Status Badge */}
          <div className="flex flex-col items-center gap-3">
            <div className="bg-primary/10 p-3 rounded-[1.25rem] shadow-xl shadow-primary/10 backdrop-blur-md border border-primary/20">
              <Zap className="h-8 w-8 text-primary" />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-muted/50 border border-border text-[9px] font-black tracking-[0.3em] text-muted-foreground uppercase">
              <ShieldCheck className="h-2.5 w-2.5 text-accent" /> Secure Athlete Link
            </div>
          </div>

          {/* Hero Content: Excellence in Motion */}
          <div className="space-y-3 text-center">
            <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-foreground leading-[0.9] uppercase italic">
              EXCELLENCE IN <span className="text-primary not-italic">MOTION.</span>
            </h1>
            <p className="text-sm md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-tight tracking-tight px-4 opacity-80">
              The premium command center for elite student-athletes to synchronize course load and training cycles.
            </p>
          </div>

          {/* Branded Google Sign In */}
          <div className="flex flex-col items-center gap-4">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-16 px-10 rounded-full bg-white text-gray-700 font-black text-lg hover:scale-105 transition-all shadow-2xl shadow-black/5 border border-gray-200 group relative overflow-hidden dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
            >
              <svg className="mr-3 h-6 w-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              SIGN IN WITH GOOGLE
              <ArrowRight className="ml-3 h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Button>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">Initialize neural profile synchronization</p>
          </div>

          {/* Compact Feature Grid - Columns for Space Optimization */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-5xl">
            {[
              { icon: GraduationCap, title: "ACADEMIC EDGE", desc: "Sync your course load." },
              { icon: Trophy, title: "ATHLETIC PEAK", desc: "Optimize your training." },
              { icon: Sparkles, title: "NEURAL SYNC", desc: "AI-driven scheduling." }
            ].map((feature, i) => (
              <div key={i} className="p-4 rounded-2xl bg-card/30 backdrop-blur-2xl border border-white/5 flex items-center gap-4 hover:border-primary/30 transition-all group">
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/10 shrink-0">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-sm tracking-tight uppercase italic text-foreground">{feature.title}</h3>
                  <p className="text-[10px] text-muted-foreground font-medium leading-tight truncate">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Unified Footer */}
        <footer className="w-full px-8 py-5 border-t border-border/20 bg-background/50 backdrop-blur-md z-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/40">ARCHITECT</span>
              <div className="h-px w-8 bg-primary/20" />
              <span className="text-sm font-black uppercase tracking-tight text-foreground italic">Emmanuel Coffie</span>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">STRIDESYNC v4.5</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">SYSTEM_OPTIMAL</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <>
      <AppSidebar theme={theme} onToggleTheme={toggleTheme} />
      <SidebarInset className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/60 backdrop-blur-xl px-6">
          <SidebarTrigger />
          <div className="flex flex-1 items-center justify-between ml-4">
            <div className="flex items-center gap-3">
              <span className="font-black tracking-tighter text-foreground uppercase text-xl italic">
                STRIDE<span className="text-primary">SYNC</span>
              </span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/20">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest hidden sm:block">LINK_STABLE</span>
            </div>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center bg-background">
          <main className="w-full max-w-7xl px-6 py-8 md:py-16 animate-in fade-in duration-500">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
