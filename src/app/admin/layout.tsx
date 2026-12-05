
"use client";

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react'; 
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button'; 
import { cn } from '@/lib/utils'; 

// Login, password reset request, and the page the reset email links to
const PUBLIC_ADMIN_PATHS = ['/admin', '/admin/forgot-password', '/admin/update-password'];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Pages that must work without a session
  const isPublicAdminPage = PUBLIC_ADMIN_PATHS.includes(pathname);

  useEffect(() => {
    if (!authLoading && !user && !isPublicAdminPage) {
      router.replace('/admin');
    }
  }, [user, authLoading, router, isPublicAdminPage]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Loading admin panel...</p>
      </div>
    );
  }

  if (!user && !isPublicAdminPage) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="ml-4 text-lg">Redirecting to login...</p>
        </div>
    );
  }
  
  if (!user && isPublicAdminPage) {
     return <div className="flex-grow container mx-auto p-4 md:p-8 flex items-center justify-center">{children}</div>;
  }


  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-card text-card-foreground p-4 shadow-xl sticky top-0 z-40">
        <div className="container mx-auto flex justify-center items-center"> {/* Changed justify-between to justify-center */}
          <Link href="/admin/dashboard" className="text-xl font-bold font-headline text-primary hover:text-primary/80 transition-opacity">Admin Panel</Link>
          {/* 
            If other elements were to be on the right, we would need a different flex strategy,
            e.g., making the Link grow or using spacer divs. But with only the title, justify-center works.
            The empty nav below does not affect centering.
          */}
          <nav className="flex items-center gap-2">
             {/* Placeholder for any future admin header specific nav items if needed */}
          </nav>
        </div>
      </header>
      <main className="flex-grow container mx-auto my-4 bg-card text-card-foreground rounded-lg shadow-xl p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}

