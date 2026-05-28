"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md mx-4 mt-4 rounded-xl flex items-center justify-between px-6 py-4">
      <div className="font-bold text-2xl text-blue-600">
        <Link href="/">Univision Counsel</Link>
      </div>
      <div className="hidden md:flex items-center space-x-6">
        <Link href="/courses" className="text-gray-600 hover:text-blue-600 font-medium">Courses</Link>
        <Link href="/about" className="text-gray-600 hover:text-blue-600 font-medium">About</Link>
        <Link href="/support" className="text-gray-600 hover:text-blue-600 font-medium">Support</Link>
      </div>
      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <Link href="/profile" className="text-gray-600 hover:text-blue-600 font-medium">Profile</Link>
          </>
        ) : (
          <>
            <Link href="/signin" className="text-gray-600 hover:text-blue-600 font-medium">Sign In</Link>
            <Link href="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">Sign Up</Link>
          </>
        )}
      </div> 
    </nav>
  );
}
