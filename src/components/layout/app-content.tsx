'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Loader2, Sparkles, Trophy, GraduationCap, ArrowRight } from 'lucide-react';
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
          description: "The authentication window was terminated. Please ensure popups are permitted in your browser settings.",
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
           <Loader2 className="h-16 w-16 text-primary animate-spin" />
           <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-accent animate-pulse" />
        </div>
        <p className="mt-6 text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em] animate-pulse">Calibrating Neural Link...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-12 relative overflow-hidden bg-background selection:bg-accent selection:text-accent-foreground">
        <div className="absolute inset-0 bg-mesh opacity-40 dark:opacity-60" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary),0.05),transparent_70%)]" />
        
        <div className="relative z-10 max-w-5xl w-full text-center space-y-12 md:space-y-20">
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-1000 slide-in-from-top-12">
            <div className="inline-flex items-center gap-3 bg-card/40 backdrop-blur-xl border border-border/50 px-6 py-2 rounded-full shadow-2xl">
              <Sparkles className="h-4 w-4 text-accent animate-pulse" />
              <span className="text-[10px] font-black italic tracking-[0.3em] text-foreground uppercase">EXCELLENCE_IN_MOTION</span>
            </div>
            
            <div className="relative inline-block">
              <h1 className="text-7xl sm:text-9xl md:text-[12rem] font-black italic tracking-tighter text-foreground leading-[0.8] drop-shadow-2xl">
                STRIDE<span className="text-accent relative">SYNC<div className="absolute -bottom-2 left-0 w-full h-2 bg-accent/20 blur-xl" /></span>
              </h1>
            </div>

            <p className="text-lg md:text-3xl text-muted-foreground max-w-3xl mx-auto leading-relaxed px-4 font-medium italic opacity-80">
              The high-performance command center for elite student-athletes. 
              <span className="block text-foreground mt-2 font-black not-italic tracking-tight">SYNCHRONIZE YOUR PEAK.</span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 px-4 animate-in slide-in-from-bottom-12 duration-1000 delay-300 fill-mode-both">
            <div className="futuristic-card p-8 md:p-10 rounded-[2.5rem] space-y-6 text-center flex flex-col items-center group hover:border-primary/50 transition-all hover:-translate-y-2">
              <div className="bg-primary/10 p-4 rounded-2xl group-hover:bg-primary/20 transition-colors">
                <GraduationCap className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-black italic text-foreground uppercase tracking-tight">ACADEMIC_EDGE</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">Strategize complex assignment cycles with neural precision and clarity.</p>
            </div>
            
            <div className="futuristic-card p-8 md:p-10 rounded-[2.5rem] space-y-6 text-center flex flex-col items-center group hover:border-accent/50 transition-all hover:-translate-y-2 border-t-4 border-t-accent/20">
              <div className="bg-accent/10 p-4 rounded-2xl group-hover:bg-accent/20 transition-colors">
                <Trophy className="h-10 w-10 text-accent" />
              </div>
              <h3 className="text-xl font-black italic text-foreground uppercase tracking-tight">ATHLETIC_PEAK</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">Monitor training load and recovery protocols to maintain absolute supremacy.</p>
            </div>

            <div className="futuristic-card p-8 md:p-10 rounded-[2.5rem] space-y-6 text-center flex flex-col items-center group hover:border-amber-500/50 transition-all hover:-translate-y-2">
              <div className="bg-amber-500/10 p-4 rounded-2xl group-hover:bg-amber-500/20 transition-colors">
                <Zap className="h-10 w-10 text-amber-500" />
              </div>
              <h3 className="text-xl font-black italic text-foreground uppercase tracking-tight">NEURAL_SYNC</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">AI-optimized scheduling designed to eliminate cognitive drag and maximize output.</p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-8 pt-8 px-4 animate-in fade-in duration-1000 delay-700 fill-mode-both">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-black px-16 h-16 md:h-20 rounded-3xl shadow-[0_0_50px_rgba(var(--primary),0.3)] text-xl md:text-2xl italic group relative overflow-hidden transition-all active:scale-95"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              {isLoggingIn ? (
                <Loader2 className="mr-4 h-8 w-8 animate-spin" />
              ) : (
                <LogIn className="mr-4 h-6 w-6 md:h-8 md:w-8 transition-transform group-hover:translate-x-2" />
              )}
              {isLoggingIn ? 'CALIBRATING...' : 'INITIALIZE_NEURAL_LINK'}
            </Button>
            
            <div className="space-y-2 opacity-40 hover:opacity-100 transition-opacity">
               <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.5em] text-center">
                Secure Authentication Node Active
              </p>
              <div className="flex justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-1 w-4 bg-accent/30 rounded-full" />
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
        <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-md px-6 transition-all duration-300">
          <SidebarTrigger className="-ml-1 h-10 w-10 hover:bg-accent/10 hover:text-accent rounded-xl" />
          <div className="flex flex-1 items-center justify-between ml-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 bg-accent rounded-full hidden md:block" />
              <span className="font-black italic tracking-tighter text-foreground md:hidden text-2xl uppercase">
                STRIDE<span className="text-accent">SYNC</span>
              </span>
              <div className="hidden md:flex flex-col">
                <span className="text-[10px] font-black uppercase text-accent tracking-[0.2em]">Active_Session</span>
                <span className="text-xs font-mono text-muted-foreground uppercase">Neural-Link V4.0.2</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col items-end">
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest opacity-60">Biometric Sync</span>
                 <span className="text-[10px] font-black text-accent uppercase flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(var(--accent),0.5)]" />
                   100% ONLINE
                 </span>
              </div>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-x-hidden flex flex-col items-center">
          <main className="w-full max-w-7xl px-4 py-8 md:py-12 sm:px-8 lg:px-12 mx-auto">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
