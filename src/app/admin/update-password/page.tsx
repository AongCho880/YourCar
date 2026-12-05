"use client";

import { useEffect, useState } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabaseClient';

const updatePasswordSchema = z.object({
  password: z.string().min(8, { message: "Password must be at least 8 characters." }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>;

/**
 * Target of the "reset password" email (see sendAdminPasswordResetEmail in AuthContext).
 * Supabase signs the user in from the link (recovery session); this page sets the new password.
 */
export default function UpdatePasswordPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    // The recovery link creates a session (PASSWORD_RECOVERY event); without one the link is invalid or expired
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setHasSession(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const onSubmit = async (values: UpdatePasswordFormValues) => {
    setIsSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setIsSubmitting(false);

    if (error) {
      toast({ variant: "destructive", title: "Password Update Failed", description: error.message });
      return;
    }
    toast({ title: "Password Updated", description: "Your new password is saved." });
    router.replace('/admin/dashboard');
  };

  if (hasSession === null) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen -mt-16">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold font-headline text-primary">Choose a New Password</CardTitle>
          <CardDescription>
            {hasSession
              ? "Enter and confirm your new admin password."
              : "This reset link is invalid or has expired. Request a new one from the login page."}
          </CardDescription>
        </CardHeader>
        {hasSession && (
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input type="password" autoComplete="new-password" disabled={isSubmitting} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input type="password" autoComplete="new-password" disabled={isSubmitting} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                  Update Password
                </Button>
              </form>
            </Form>
          </CardContent>
        )}
        <CardFooter className="pt-6">
          <Button variant="outline" className="w-full" asChild>
            <Link href={hasSession ? "/admin/dashboard" : "/admin/forgot-password"}>
              <LogIn className="mr-2 h-4 w-4" /> {hasSession ? "Back to Dashboard" : "Request a New Link"}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
