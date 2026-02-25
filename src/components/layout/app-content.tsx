'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Loader2, Sparkles, Trophy, GraduationCap, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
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

  useEffect(() => {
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
    provider.setCustomParameters({
      prompt: 'select_account'
    });
    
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
        title: "Synchronization Successful",
        description: `Welcome back, ${authUser.displayName}`,
      });
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
          title: "Neural Link Interrupted",
          description: "Sign-in was canceled. Please ensure your browser isn't blocking the popup window and that this domain is authorized in Firebase.",
          variant: "destructive"
        });
      } else {
        console.error("Login failed:", error);
        toast({
          variant: "destructive",
          title: "System Initialization Failure",
          description: error.message || "An unexpected error occurred during neural synchronization.",
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <div className="relative">
           <Loader2 className="h-20 w-20 text-primary animate-spin" />
           <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-accent animate-pulse" />
        </div>
        <p className="mt-8 text-muted-foreground font-mono text-xs uppercase tracking-[0.5em] animate-pulse">Syncing Neural Core...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 md:p-16 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-mesh opacity-30 dark:opacity-50" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_40%,rgba(var(--primary),0.08),transparent_60%)] pointer-events-none" />
        
        <div className="relative z-10 max-w-6xl w-full text-center space-y-16 md:space-y-24 flex flex-col items-center">
          {/* Hero Section */}
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-1000 slide-in-from-top-12 flex flex-col items-center">
            <div className="inline-flex items-center gap-3 bg-card/30 backdrop-blur-3xl border border-white/10 px-8 py-3 rounded-full shadow-2xl transition-transform hover:scale-105 cursor-default">
              <ShieldCheck className="h-5 w-5 text-accent animate-pulse" />
              <span className="text-[10px] font-black italic tracking-[0.4em] text-foreground uppercase">SECURE_PROTOCOL_ACTIVE</span>
            </div>
            
            <div className="relative">
              <h1 className="text-8xl sm:text-9xl md:text-[14rem] font-black italic tracking-tighter text-foreground leading-[0.8] drop-shadow-2xl">
                STRIDE<span className="text-accent relative">SYNC<div className="absolute -bottom-4 left-0 w-full h-4 bg-accent/20 blur-3xl" /></span>
              </h1>
            </div>

            <p className="text-xl md:text-4xl text-muted-foreground max-w-4xl mx-auto leading-tight font-medium italic opacity-90 px-6">
              The high-performance command center for elite student-athletes. 
              <span className="block text-foreground mt-4 font-black not-italic tracking-tight text-3xl md:text-5xl uppercase">SYNCHRONIZE YOUR PEAK.</span>
            </p>
          </div>

          {/* Feature Grid - Centered */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 w-full max-w-5xl animate-in slide-in-from-bottom-12 duration-1000 delay-300 fill-mode-both">
            {[
              { icon: GraduationCap, title: "ACADEMIC_EDGE", desc: "Strategize assignment cycles with neural precision.", accent: "border-primary/30" },
              { icon: Trophy, title: "ATHLETIC_PEAK", desc: "Monitor training load and recovery protocols.", accent: "border-accent/30" },
              { icon: Cpu, title: "NEURAL_SYNC", desc: "AI-optimized scheduling to maximize output.", accent: "border-amber-500/30" }
            ].map((f, i) => (
              <div key={i} className={`futuristic-card p-10 rounded-[3rem] space-y-6 text-center flex flex-col items-center group hover:bg-white/[0.03] transition-all hover:-translate-y-3 border-t-4 ${f.accent}`}>
                <div className="bg-foreground/5 p-5 rounded-3xl group-hover:bg-foreground/10 transition-colors">
                  <f.icon className="h-12 w-12 text-foreground/80 group-hover:text-accent transition-colors" />
                </div>
                <h3 className="text-2xl font-black italic text-foreground uppercase tracking-tight">{f.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Login Action - Centered */}
          <div className="flex flex-col items-center justify-center gap-10 pt-12 w-full animate-in fade-in duration-1000 delay-700 fill-mode-both">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full md:w-[450px] bg-primary hover:bg-primary/90 text-primary-foreground font-black px-12 h-20 md:h-24 rounded-[2.5rem] shadow-[0_0_60px_rgba(var(--primary),0.25)] text-2xl md:text-3xl italic group relative overflow-hidden transition-all active:scale-95 border-b-8 border-primary-foreground/10"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              {isLoggingIn ? (
                <Loader2 className="mr-6 h-10 w-10 animate-spin" />
              ) : (
                <LogIn className="mr-6 h-8 w-8 md:h-10 md:w-10 transition-transform group-hover:translate-x-3" />
              )}
              {isLoggingIn ? 'INITIALIZING...' : 'START_NEURAL_LINK'}
            </Button>
            
            <div className="space-y-4 opacity-50 hover:opacity-100 transition-opacity">
               <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.6em] text-center">
                Authentication Encryption: RSA-4096 Active
              </p>
              <div className="flex justify-center gap-2">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-1.5 w-6 bg-accent/20 rounded-full animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppSidebar theme={theme} onToggleTheme={toggleTheme} />
      <SidebarInset className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-xl px-6 transition-all duration-300">
          <SidebarTrigger className="-ml-1 h-12 w-12 hover:bg-accent/10 hover:text-accent rounded-2xl" />
          <div className="flex flex-1 items-center justify-between ml-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-1.5 bg-accent rounded-full hidden md:block" />
              <span className="font-black italic tracking-tighter text-foreground md:hidden text-2xl uppercase">
                STRIDE<span className="text-accent">SYNC</span>
              </span>
              <div className="hidden md:flex flex-col">
                <span className="text-[11px] font-black uppercase text-accent tracking-[0.3em]">NEURAL_INTERFACE</span>
                <span className="text-[10px] font-mono text-muted-foreground uppercase opacity-70">Authenticated Access v4.2.1</span>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="hidden sm:flex flex-col items-end">
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest opacity-50">Identity Verified</span>
                 <span className="text-[11px] font-black text-accent uppercase flex items-center gap-3">
                   <div className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse shadow-[0_0_12px_rgba(var(--accent),0.6)]" />
                   LINK_STABLE
                 </span>
              </div>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-x-hidden flex flex-col items-center bg-background">
          <main className="w-full max-w-7xl px-6 py-12 md:py-20 sm:px-12 lg:px-16 mx-auto animate-in fade-in duration-1000">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
