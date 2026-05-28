"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function fetchProfile() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (authUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
          
        if (profile) {
          setUser({
            name: profile.full_name,
            email: authUser.email,
            mobile: profile.mobile_number,
            dob: profile.date_of_birth,
            referralId: profile.referral_id,
            walletBalance: profile.wallet_balance
          });
        }
      }
      setLoading(false);
    }
    fetchProfile();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  if (loading) {
    return <main className="min-h-screen pt-32 px-6 flex justify-center"><p className="text-gray-500 animate-pulse">Loading Profile...</p></main>;
  }

  if (!user) {
    return (
      <main className="min-h-screen pt-32 px-6 flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 text-center max-w-md">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-500 mb-8">Please sign in or create an account to view and manage your profile.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signin" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition w-full sm:w-auto">
              Sign In
            </Link>
            <Link href="/signup" className="bg-white text-blue-600 border border-blue-200 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition w-full sm:w-auto">
              Sign Up
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">My Profile</h1>
        <button 
          onClick={handleLogout} 
          className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 px-6 py-2.5 rounded-xl font-bold transition shadow-sm"
        >
          Log Out
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Profile Info Card */}
        <div className="md:col-span-2 bg-white border border-gray-100 p-8 rounded-2xl shadow-sm h-fit">
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Personal Details</h2>
            <button className="text-blue-600 text-sm font-semibold hover:underline">Edit</button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <span className="text-gray-500 font-medium">Full Name</span>
              <span className="col-span-2 font-semibold text-gray-900">{user.name || "-"}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-gray-500 font-medium">Email ID</span>
              <span className="col-span-2 font-semibold text-gray-900">{user.email || "-"}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-gray-500 font-medium">Mobile Number</span>
              <span className="col-span-2 font-semibold text-gray-900">{user.mobile || "-"}</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <span className="text-gray-500 font-medium">Date of Birth</span>
              <span className="col-span-2 font-semibold text-gray-900">{user.dob || "-"}</span>
            </div>
          </div>
        </div>

        {/* Learn and Earn Card */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-8 rounded-2xl shadow-sm flex flex-col justify-center items-center text-center">
          <div className="text-5xl mb-4">🏆</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Learn & Earn</h2>
          
          <div className="bg-white px-6 py-3 rounded-xl shadow-sm border border-gray-100 w-full mb-6">
            <span className="block text-sm text-gray-500 mb-1">Your Unique Referral ID</span>
            <span className="block text-2xl font-black text-purple-600 tracking-wider select-all">{user.referralId}</span>
          </div>

          <div className="bg-white px-6 py-4 rounded-xl shadow-sm border border-gray-100 w-full text-center">
            <span className="block text-sm text-gray-500 mb-1">Wallet Balance</span>
            <span className="block text-3xl font-bold text-green-600">₹{user.walletBalance}</span>
            <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition text-sm">
              Withdraw Funds
            </button>
          </div>
          
          <p className="mt-4 text-xs text-gray-500 text-left">
            *Share your Referral ID with friends. Get 25% credited to your wallet for each successful enrollment!
          </p>
        </div>

      </div>
    </main>
  );
}