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
        title: "Welcome back",
        description: `Successfully signed in as ${authUser.displayName}`,
      });
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
          title: "Sign-in interrupted",
          description: "The authentication window was closed. Please try again.",
          variant: "destructive"
        });
      } else {
        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: error.message || "Failed to sign in. Please check your connection.",
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        <div className="absolute inset-0 hero-gradient pointer-events-none" />
        
        <div className="max-w-4xl w-full space-y-12 relative z-10 animate-slow-fade">
          <div className="flex justify-center mb-8">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <Zap className="h-8 w-8 text-primary" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-foreground">
              Excellence in <span className="text-primary italic">Motion.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
              The high-performance workspace for elite student-athletes. Synchronize your academics, training, and recovery in one unified command center.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button 
              size="lg" 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-14 px-8 rounded-full bg-primary text-primary-foreground font-bold text-lg hover:scale-105 transition-transform"
            >
              {isLoggingIn ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
              Get Started with Google
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
            {[
              { icon: GraduationCap, title: "Academic Edge", desc: "Master your course load with precision." },
              { icon: Trophy, title: "Athletic Peak", desc: "Optimize your training & recovery cycles." },
              { icon: Sparkles, title: "Neural Sync", desc: "AI-driven scheduling for peak performance." }
            ].map((feature, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card border text-left space-y-3 hover:border-primary/50 transition-colors">
                <feature.icon className="h-6 w-6 text-primary" />
                <h3 className="font-bold text-lg">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <footer className="absolute bottom-8 text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground opacity-50">
          StrideSync v2.5 • Authorized Access Only
        </footer>
      </div>
    );
  }

  return (
    <>
      <AppSidebar theme={theme} onToggleTheme={toggleTheme} />
      <SidebarInset className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-md px-6">
          <SidebarTrigger className="h-10 w-10 hover:bg-accent/10 rounded-xl" />
          <div className="flex flex-1 items-center justify-between ml-4">
            <div className="flex items-center gap-3">
              <span className="font-bold tracking-tight text-foreground uppercase text-lg">
                Stride<span className="text-primary">Sync</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
               <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hidden sm:block">System Link Stable</span>
            </div>
          </div>
        </header>
        <div className="flex-1 flex flex-col bg-background">
          <main className="w-full max-w-6xl px-6 py-8 md:py-12 mx-auto animate-slow-fade">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}