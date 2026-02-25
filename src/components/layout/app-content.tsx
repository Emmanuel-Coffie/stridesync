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
    // Flag to handle hydration issues
    setMounted(true);
    
    // Sync theme with local storage and document class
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
    // Force account selection to resolve common popup issues in hosted environments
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

  // Prevent hydration mismatch: the server always renders the loading state
  // and the client will match it until the mounted effect runs.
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
        <div className="absolute inset-0 hero-gradient pointer-events-none opacity-50" />
        
        <div className="max-w-4xl w-full space-y-12 relative z-10 animate-slow-fade">
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 p-4 rounded-3xl shadow-2xl shadow-primary/20">
              <Zap className="h-10 w-10 text-primary" />
            </div>
          </div>

          <div className="space-y-6">
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-foreground leading-[0.9]">
              EXCELLENCE IN <span className="text-primary italic">MOTION.</span>
            </h1>
            <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed tracking-tight">
              The high-performance command center for elite student-athletes. Synchronize your course load and training cycles.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-16 px-10 rounded-full bg-primary text-primary-foreground font-black text-xl hover:scale-105 transition-all shadow-2xl shadow-primary/30"
            >
              {isLoggingIn ? <Loader2 className="mr-3 h-6 w-6 animate-spin" /> : <LogIn className="mr-3 h-6 w-6" />}
              INITIALIZE NEURAL LINK
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20">
            {[
              { icon: GraduationCap, title: "ACADEMIC EDGE", desc: "Master your complex course load with tactical precision." },
              { icon: Trophy, title: "ATHLETIC PEAK", desc: "Optimize your high-intensity training & recovery cycles." },
              { icon: Sparkles, title: "NEURAL SYNC", desc: "AI-driven scheduling calibrated for peak human performance." }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2rem] bg-card/40 backdrop-blur-xl border border-border/50 text-left space-y-4 hover:border-primary/50 transition-all group">
                <div className="p-3 rounded-2xl bg-primary/5 w-fit group-hover:bg-primary/10 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-black text-lg tracking-tight uppercase italic text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <footer className="absolute bottom-8 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-30">
          STRIDESYNC v4.0 • AUTHORIZED PERSONNEL ONLY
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
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/20">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest hidden sm:block">LINK_STABLE</span>
               </div>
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
