'use client';

import { ReactNode, useState, useEffect } from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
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
      console.error("Login failed:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "An unexpected error occurred during authentication.",
      });
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="mt-4 text-muted-foreground font-mono text-xs uppercase tracking-widest">Calibrating Neural Link...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-mesh opacity-50" />
        
        <div className="relative z-10 max-w-4xl w-full text-center space-y-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 px-4 py-1 rounded-full">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-[10px] font-black italic tracking-widest text-accent uppercase">Excellence in Motion</span>
            </div>
            <h1 className="text-7xl md:text-9xl font-black italic tracking-tighter text-foreground">
              STRIDE<span className="text-accent">SYNC</span>
            </h1>
            <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Sync your academic dominance with your physical peak. 
              The intelligent command center for elite student-athletes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="futuristic-card p-8 rounded-3xl space-y-4">
              <GraduationCap className="h-10 w-10 text-primary" />
              <h3 className="text-xl font-bold italic text-foreground">ACADEMIC_EDGE</h3>
              <p className="text-sm text-muted-foreground">Manage complex assignment cycles and project timelines with neural precision.</p>
            </div>
            <div className="futuristic-card p-8 rounded-3xl space-y-4">
              <Trophy className="h-10 w-10 text-accent" />
              <h3 className="text-xl font-bold italic text-foreground">ATHLETIC_PEAK</h3>
              <p className="text-sm text-muted-foreground">Track training load, recovery cycles, and performance metrics in real-time.</p>
            </div>
            <div className="futuristic-card p-8 rounded-3xl space-y-4">
              <Zap className="h-10 w-10 text-amber-500" />
              <h3 className="text-xl font-bold italic text-foreground">SMART_SYNC</h3>
              <p className="text-sm text-muted-foreground">AI-driven schedule optimization to eliminate cognitive load and maximize output.</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8">
            <Button 
              size="lg" 
              onClick={handleLogin}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-black px-12 h-16 rounded-2xl shadow-2xl shadow-primary/20 text-xl italic group"
            >
              <LogIn className="mr-3 h-6 w-6 transition-transform group-hover:translate-x-1" />
              INITIALIZE GOOGLE SYNC
            </Button>
          </div>
          
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest pt-12">
            By connecting, you agree to the StrideSync performance protocol.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <AppSidebar theme={theme} onToggleTheme={toggleTheme} />
      <SidebarInset>
        <div className="flex-1 overflow-auto">
          <main className="container mx-auto px-4 py-8 md:px-8 max-w-7xl">
            {children}
          </main>
        </div>
      </SidebarInset>
    </>
  );
}