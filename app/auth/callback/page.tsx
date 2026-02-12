"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState("Processing...");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) throw sessionError;
        
        if (session?.user) {
          const user = session.user;
          
          // Check if user exists in custom User table
          const { data: existingUser, error: fetchError } = await supabase
            .from('User')
            .select('*')
            .eq('googleId', user.id)
            .maybeSingle();

          if (fetchError && fetchError.code !== 'PGRST116') {
            throw fetchError;
          }

          if (!existingUser) {
            setStatus("Creating account...");
            
            // Create new user in custom table
            const { data: newUser, error: insertError } = await supabase
              .from('User')
              .insert([{
                email: user.email,
                name: user.user_metadata.full_name || user.user_metadata.name || user.email?.split('@')[0],
                googleId: user.id,
                lastLogin: new Date().toISOString(),
                createdAt: new Date().toISOString()
              }])
              .select()
              .single();

            if (insertError) throw insertError;
            
            if (newUser) {
              localStorage.setItem('userId', newUser.id);
              localStorage.setItem('userEmail', newUser.email);
              localStorage.setItem('userName', newUser.name || '');
            }
          } else {
            setStatus("Logging in...");
            
            // Update last login
            await supabase
              .from('User')
              .update({ lastLogin: new Date().toISOString() })
              .eq('id', existingUser.id);
            
            localStorage.setItem('userId', existingUser.id);
            localStorage.setItem('userEmail', existingUser.email);
            localStorage.setItem('userName', existingUser.name || '');
          }
          
          setStatus("Redirecting...");
          router.push("/watchlist");
        } else {
          throw new Error("No session found");
        }
      } catch (error: any) {
        console.error('Auth callback error:', error);
        setStatus("Error: " + error.message);
        setTimeout(() => router.push("/auth"), 2000);
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black">
      <div className="text-center">
        <div className="text-white text-xl mb-4">{status}</div>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
      </div>
    </div>
  );
}
