'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Loader2, Sparkles, Trophy, GraduationCap, ShieldCheck, ArrowRight, Code } from 'lucide-react';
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
    const initialTheme = savedTheme || 'dark';
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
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

  if (!mounted || isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        {/* Decorative background elements */}
        <div className="absolute inset-0 hero-gradient pointer-events-none opacity-50" />
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 blur-[120px] rounded-full" />
        
        <div className="max-w-4xl w-full space-y-12 relative z-10 animate-slow-fade">
          {/* Logo Brand Mark */}
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 p-4 rounded-3xl shadow-2xl shadow-primary/20 backdrop-blur-md border border-primary/20">
              <Zap className="h-10 w-10 text-primary" />
            </div>
          </div>

          {/* Meaningful Hero Section */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted border border-border text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-4">
              <ShieldCheck className="h-3 w-3 text-accent" /> Secure Athlete Access
            </div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-foreground leading-[0.9] text-center">
              EXCELLENCE IN <span className="text-primary italic">MOTION.</span>
            </h1>
            <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed tracking-tight">
              The high-performance command center for elite student-athletes. Synchronize your course load and training cycles with tactical precision.
            </p>
          </div>

          {/* Tactical Login Section */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-16 px-10 rounded-full bg-primary text-primary-foreground font-black text-xl hover:scale-105 transition-all shadow-2xl shadow-primary/30 group"
            >
              {isLoggingIn ? <Loader2 className="mr-3 h-6 w-6 animate-spin" /> : <LogIn className="mr-3 h-6 w-6" />}
              INITIALIZE NEURAL LINK
              <ArrowRight className="ml-2 h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Button>
          </div>

          {/* Pillars of Performance Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20">
            {[
              { 
                icon: GraduationCap, 
                title: "ACADEMIC EDGE", 
                desc: "Master your complex course load. Track assignments, projects, and study sessions in sync with your athletic calendar." 
              },
              { 
                icon: Trophy, 
                title: "ATHLETIC PEAK", 
                desc: "Optimize your high-intensity training. Log sessions, monitor recovery, and never miss a practice or match." 
              },
              { 
                icon: Sparkles, 
                title: "NEURAL SYNC", 
                desc: "AI-driven scheduling calibrated for peak human performance. Balance your duality as a student and an athlete." 
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2.5rem] bg-card/30 backdrop-blur-2xl border border-white/5 text-left space-y-4 hover:border-primary/40 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
                <div className="p-4 rounded-2xl bg-primary/5 w-fit group-hover:bg-primary/10 transition-colors border border-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-black text-xl tracking-tight uppercase italic text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Footer */}
        <footer className="absolute bottom-8 w-full px-6 flex flex-col md:flex-row items-center justify-between gap-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 group">
            <div className="h-px w-8 bg-border/50 group-hover:w-12 group-hover:bg-primary transition-all" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
              DEVELOPED BY <span className="text-foreground font-black group-hover:text-primary transition-colors">EMMANUEL COFFIE</span>
            </span>
          </div>
          
          <div className="flex gap-8 text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/40">
            <span className="flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-primary" /> STRIDESYNC v4.0</span>
            <span className="hidden sm:inline-flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-accent" /> NEURAL_SECURE</span>
            <span className="hidden sm:inline-flex items-center gap-2"><div className="h-1 w-1 rounded-full bg-primary" /> EXCELLENCE_IN_MOTION</span>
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
          <main className="w-full max-w-7xl px-6 py-8 md:py-16 animate-slow-fade">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
