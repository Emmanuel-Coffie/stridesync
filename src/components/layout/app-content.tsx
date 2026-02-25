'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Sparkles, Trophy, GraduationCap, ShieldCheck, ArrowRight } from 'lucide-react';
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
    // 1. Check local storage
    const savedTheme = localStorage.getItem('stride-theme') as 'light' | 'dark' | null;
    
    // 2. Fallback to system preference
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
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
          title: "Connection Interrupted",
          description: "Sign-in popup closed. Ensure popups are allowed for this domain.",
          variant: "destructive"
        });
      } else {
        toast({
          variant: "destructive",
          title: "Neural Link Error",
          description: error.message || "Authentication failed. Please check your connection.",
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Skip loading visuals for a seamless experience
  if (!mounted) return null;

  if (!user && !isUserLoading) {
    return (
      <div className="min-h-screen bg-background relative flex flex-col items-center overflow-x-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 hero-gradient pointer-events-none opacity-40" />
        
        <div className="max-w-7xl w-full flex-1 flex flex-col items-center justify-center px-6 py-12 md:py-20 text-center z-10 animate-in fade-in duration-700">
          {/* Logo Brand Mark */}
          <div className="mb-8">
            <div className="bg-primary/10 p-4 rounded-[1.5rem] shadow-xl shadow-primary/10 backdrop-blur-md border border-primary/20 inline-block">
              <Zap className="h-10 w-10 text-primary" />
            </div>
          </div>

          {/* Hero Section */}
          <div className="space-y-6 max-w-5xl mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-muted/50 border border-border text-[10px] font-black tracking-[0.3em] text-muted-foreground uppercase">
              <ShieldCheck className="h-3 w-3 text-accent" /> Secure Athlete Access
            </div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-foreground leading-[0.9] text-center uppercase italic">
              EXCELLENCE IN <span className="text-primary not-italic">MOTION.</span>
            </h1>
            <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-tight tracking-tight">
              Synchronize your academic load and training cycles with the ultimate command center for elite student-athletes.
            </p>
          </div>

          {/* Google Sign In Button */}
          <div className="flex flex-col gap-4 justify-center items-center mb-16">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-16 px-10 rounded-full bg-white text-gray-700 font-black text-xl hover:scale-105 transition-all shadow-2xl shadow-black/5 border border-gray-200 group relative overflow-hidden dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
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
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Initialize Neural Link to synchronize profile</p>
          </div>

          {/* Feature Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl mb-12">
            {[
              { 
                icon: GraduationCap, 
                title: "ACADEMIC EDGE", 
                desc: "Master your complex course load. Track assignments in sync with your athletic calendar." 
              },
              { 
                icon: Trophy, 
                title: "ATHLETIC PEAK", 
                desc: "Optimize high-intensity training. Log sessions and monitor recovery cycles." 
              },
              { 
                icon: Sparkles, 
                title: "NEURAL SYNC", 
                desc: "AI-driven scheduling calibrated for peak performance. Balance your duality." 
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2rem] bg-card/30 backdrop-blur-2xl border border-white/5 text-left space-y-4 hover:border-primary/30 transition-all group relative overflow-hidden">
                <div className="p-3.5 rounded-2xl bg-primary/5 w-fit border border-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-black text-xl tracking-tight uppercase italic text-foreground">{feature.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Footer */}
        <footer className="w-full px-6 py-8 border-t border-border/20 bg-background/50 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-1">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/50 mb-0.5">Architect & Lead Developer</span>
              <div className="flex items-center gap-3">
                <div className="h-px w-10 bg-primary/30" />
                <span className="text-base font-black uppercase tracking-tight text-foreground italic">
                  Emmanuel Coffie
                </span>
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
              {[
                { label: 'STRIDESYNC v4.5', color: 'bg-primary' },
                { label: 'NEURAL_SECURE', color: 'bg-accent' },
                { label: 'SYSTEM_OPTIMAL', color: 'bg-emerald-500' }
              ].map((status, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`h-1.5 w-1.5 rounded-full ${status.color} ${i === 0 ? 'animate-pulse' : ''}`} />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">{status.label}</span>
                </div>
              ))}
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // If loading or user authenticated, show the app layout (or a blank state if loading)
  if (isUserLoading) return null;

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