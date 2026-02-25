'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Loader2, Sparkles, Trophy, GraduationCap, ShieldCheck, ArrowRight } from 'lucide-react';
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
        
        <div className="max-w-7xl w-full space-y-12 relative z-10 animate-slow-fade py-12">
          {/* Logo Brand Mark */}
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 p-5 rounded-[2rem] shadow-2xl shadow-primary/20 backdrop-blur-md border border-primary/20">
              <Zap className="h-12 w-12 text-primary" />
            </div>
          </div>

          {/* Meaningful Hero Section */}
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-muted border border-border text-[11px] font-black tracking-[0.3em] text-muted-foreground uppercase mb-4">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Secure Athlete Access
            </div>
            <h1 className="text-6xl md:text-9xl font-black tracking-tighter text-foreground leading-[0.85] text-center">
              EXCELLENCE IN <span className="text-primary italic">MOTION.</span>
            </h1>
            <p className="text-xl md:text-3xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed tracking-tight mt-8">
              The high-performance command center for elite student-athletes. Synchronize your course load and training cycles with tactical precision.
            </p>
          </div>

          {/* Tactical Login Section */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-20 px-12 rounded-full bg-primary text-primary-foreground font-black text-2xl hover:scale-105 transition-all shadow-2xl shadow-primary/30 group"
            >
              {isLoggingIn ? <Loader2 className="mr-3 h-7 w-7 animate-spin" /> : <LogIn className="mr-3 h-7 w-7" />}
              INITIALIZE NEURAL LINK
              <ArrowRight className="ml-3 h-6 w-6 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Button>
          </div>

          {/* Pillars of Performance Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-24">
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
              <div key={i} className="p-10 rounded-[3rem] bg-card/40 backdrop-blur-3xl border border-white/5 text-left space-y-6 hover:border-primary/40 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 blur-3xl -mr-20 -mt-20 group-hover:bg-primary/10 transition-colors" />
                <div className="p-5 rounded-3xl bg-primary/5 w-fit group-hover:bg-primary/10 transition-colors border border-primary/10">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-black text-2xl tracking-tight uppercase italic text-foreground">{feature.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Neatly Arranged Footer */}
        <footer className="w-full mt-auto px-10 py-10 border-t border-border/40 bg-background/50 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col items-center md:items-start gap-2 group">
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 mb-1">Architect & Lead Developer</span>
              <div className="flex items-center gap-4">
                <div className="h-px w-12 bg-primary/30 group-hover:w-20 group-hover:bg-primary transition-all duration-500" />
                <span className="text-lg font-black uppercase tracking-tight text-foreground group-hover:text-primary transition-colors italic">
                  Emmanuel Coffie
                </span>
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-x-12 gap-y-4">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">STRIDESYNC v4.2</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">NEURAL_SECURE</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60">SYSTEM_OPTIMAL</span>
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
          <main className="w-full max-w-7xl px-6 py-8 md:py-16 animate-slow-fade">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
