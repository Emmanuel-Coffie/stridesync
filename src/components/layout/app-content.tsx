'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, LogIn, Loader2, Sparkles, Trophy, GraduationCap } from 'lucide-react';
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
    // Use prompt: 'select_account' to help with some browser environments where 
    // the popup might auto-close or fail due to session issues.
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
          title: "Login Interrupted",
          description: "The sign-in window closed. Please ensure popup blockers are disabled and try again.",
        });
      } else {
        console.error("Login failed:", error);
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: error.message || "An unexpected error occurred during authentication.",
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="mt-4 text-muted-foreground font-mono text-xs uppercase tracking-widest animate-pulse">Calibrating Neural Link...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-6 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        
        <div className="relative z-10 max-w-4xl w-full text-center space-y-8 md:space-y-12">
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-700">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 px-4 py-1 rounded-full">
              <Sparkles className="h-3 w-3 md:h-4 md:w-4 text-accent" />
              <span className="text-[8px] md:text-[10px] font-black italic tracking-widest text-accent uppercase">Excellence in Motion</span>
            </div>
            <h1 className="text-6xl sm:text-8xl md:text-[10rem] font-black italic tracking-tighter text-foreground leading-[0.8]">
              STRIDE<span className="text-accent">SYNC</span>
            </h1>
            <p className="text-base md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed px-4 font-medium italic">
              Synchronize your academic dominance with your physical peak. 
              The intelligent command center for elite student-athletes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 px-4 animate-in slide-in-from-bottom-8 duration-1000">
            <div className="futuristic-card p-6 md:p-8 rounded-3xl space-y-4 text-center flex flex-col items-center border-t-2 border-t-primary/20">
              <GraduationCap className="h-8 w-8 md:h-10 md:w-10 text-primary" />
              <h3 className="text-lg md:text-xl font-bold italic text-foreground uppercase tracking-tight">ACADEMIC_EDGE</h3>
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">Manage complex assignment cycles and project timelines with neural precision.</p>
            </div>
            <div className="futuristic-card p-6 md:p-8 rounded-3xl space-y-4 text-center flex flex-col items-center border-t-2 border-t-accent/20">
              <Trophy className="h-8 w-8 md:h-10 md:w-10 text-accent" />
              <h3 className="text-lg md:text-xl font-bold italic text-foreground uppercase tracking-tight">ATHLETIC_PEAK</h3>
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">Track training load, recovery cycles, and performance metrics in real-time.</p>
            </div>
            <div className="futuristic-card p-6 md:p-8 rounded-3xl space-y-4 text-center flex flex-col items-center border-t-2 border-t-amber-500/20">
              <Zap className="h-8 w-8 md:h-10 md:w-10 text-amber-500" />
              <h3 className="text-lg md:text-xl font-bold italic text-foreground uppercase tracking-tight">SMART_SYNC</h3>
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">AI-driven schedule optimization to eliminate cognitive load and maximize output.</p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-6 pt-4 md:pt-8 px-4 animate-in fade-in duration-1000 delay-500">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-black px-12 h-14 md:h-16 rounded-2xl shadow-[0_0_30px_rgba(var(--primary),0.3)] text-lg md:text-xl italic group"
            >
              {isLoggingIn ? (
                <Loader2 className="mr-3 h-6 w-6 animate-spin" />
              ) : (
                <LogIn className="mr-3 h-5 w-5 md:h-6 md:w-6 transition-transform group-hover:translate-x-1" />
              )}
              {isLoggingIn ? 'INITIALIZING...' : 'INITIALIZE GOOGLE SYNC'}
            </Button>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em] text-center opacity-50">
              By connecting, you agree to the StrideSync performance protocol.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppSidebar theme={theme} onToggleTheme={toggleTheme} />
      <SidebarInset className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-md px-4 sm:px-6 transition-all duration-300">
          <SidebarTrigger className="-ml-1" />
          <div className="flex flex-1 items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent md:hidden" />
              <span className="font-black italic tracking-tighter text-foreground md:hidden text-lg">
                STRIDE<span className="text-accent">SYNC</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                 <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Neural Status</span>
                 <span className="text-[10px] font-black text-accent uppercase flex items-center gap-1.5">
                   <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                   Synchronized
                 </span>
              </div>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-x-hidden flex flex-col items-center">
          <main className="w-full max-w-7xl px-4 py-6 md:py-10 sm:px-6 lg:px-8 mx-auto">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}
