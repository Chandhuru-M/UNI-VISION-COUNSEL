"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";

export default function StudentDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch Profile (Wallet Balance & Earnings)
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      
      if (profileData) setProfile(profileData);

      // Fetch Enrollments with Course Details
      const { data: enrollmentData } = await supabase
        .from("enrollments")
        .select(`
          status,
          course_id,
          courses ( title )
        `)
        .eq("student_id", user.id);
        
      if (enrollmentData) setEnrollments(enrollmentData);

      // Fetch Wallet Transactions
      const { data: txData } = await supabase
        .from("wallet_transactions")
        .select(`
          amount,
          type,
          status,
          created_at,
          courses ( title ),
          profiles!wallet_transactions_referred_student_id_fkey ( full_name )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (txData) setTransactions(txData);

      if (enrollmentData && enrollmentData.length > 0) {
        const enrolledCourseIds = enrollmentData.filter(e => e.status === 'verified').map(e => e.course_id);

        if (enrolledCourseIds.length > 0) {
          // Fetch Live Sessions
          const { data: sessionData } = await supabase
            .from("course_sessions")
            .select(`*, courses(title)`)
            .in("course_id", enrolledCourseIds)
            .order("date_time", { ascending: true });
            
          if (sessionData) setSessions(sessionData);

          // Fetch Announcements
          const { data: annData } = await supabase
            .from("announcements")
            .select(`*, courses(title)`)
            .in("course_id", enrolledCourseIds)
            .order("created_at", { ascending: false });
            
          if (annData) setAnnouncements(annData);
        }
      }

      setLoading(false);
    }

    fetchData();

    // Set up Real-time subscriptions
    const channel = supabase
      .channel('student-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'course_sessions' }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enrollments' }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wallet_transactions' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  if (loading) {
    return <main className="min-h-screen pt-32 px-6 flex justify-center"><p>Loading dashboard...</p></main>;
  }

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Student Dashboard</h1>
          <p className="text-gray-500">Track your progress and access your study materials.</p>
        </div>
        <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-bold text-sm">Role: Student</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Enrollments */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 h-fit">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">My Enrolled Courses</h2>
          <div className="space-y-4">
            {enrollments.length === 0 ? (
              <p className="text-gray-500 italic">You have not enrolled in any courses yet.</p>
            ) : (
              enrollments.map((enr, idx) => (
                <div key={idx} className="border border-gray-100 p-4 rounded-xl hover:shadow-sm transition flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">{enr.courses?.title || "Unknown Course"}</h3>
                    <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                      enr.status === 'verified' ? 'bg-green-100 text-green-700' : 
                      enr.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {enr.status}
                    </span>
                  </div>
                  {enr.status === 'verified' && (
                    <button className="text-sm font-semibold text-blue-600 hover:underline">Go to Course &rarr;</button>
                  )}
                </div>
              ))
            )}
          </div>
          <Link href="/courses" className="inline-block mt-6 text-white font-bold bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl">Browse More Courses</Link>
        </div>

        {/* Live Sessions & Announcements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Live Sessions */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="text-red-500 animate-pulse">●</span> Upcoming Live Sessions
            </h2>
            <div className="space-y-4 flex-grow overflow-y-auto max-h-96 pr-2">
              {sessions.length === 0 ? (
                <p className="text-gray-500 bg-gray-50 p-4 rounded-xl text-center">No upcoming sessions right now.</p>
              ) : (
                sessions.map((session, idx) => (
                  <div key={idx} className="p-4 border border-blue-100 bg-blue-50/50 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900">{session.title}</h3>
                      <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded-md">{session.courses?.title}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{session.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-sm font-semibold text-gray-800">
                        📅 {new Date(session.date_time).toLocaleString(undefined, {
                          weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                      <a href={session.meet_link} target="_blank" rel="noopener noreferrer" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-bold transition">
                        Join Meet
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Announcements */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">📢 Announcements</h2>
            <div className="space-y-4 flex-grow overflow-y-auto max-h-96 pr-2">
              {announcements.length === 0 ? (
                <p className="text-gray-500 bg-gray-50 p-4 rounded-xl text-center">No recent announcements.</p>
              ) : (
                announcements.map((ann, idx) => (
                  <div key={idx} className="p-4 border border-gray-100 bg-gray-50 rounded-xl relative">

                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900">{ann.title}</h3>
                      <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-1 rounded-md">{ann.courses?.title}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2 whitespace-pre-wrap">{ann.message}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(ann.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Learn & Earn Wallet */}
        <div className="flex flex-col gap-6">
          <div className="bg-green-50 border border-green-100 p-8 rounded-2xl shadow-sm text-center flex flex-col justify-center items-center">
            <div className="text-5xl mb-4">💸</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Learn & Earn Wallet</h2>
            <p className="text-gray-600 mb-4">You earn 25% for every referral!</p>
            <span className="block text-4xl font-black text-green-600 mb-2">₹{profile?.wallet_balance || 0}</span>
            <span className="block text-sm font-bold text-gray-500 mb-6">Total Earned: ₹{profile?.total_referral_earnings || 0}</span>
            <Link href="/profile" className="w-full bg-white text-green-700 border border-green-200 font-bold py-3 px-4 rounded-xl hover:bg-green-100 transition shadow-sm text-lg">
              View Referral ID / Redeem
            </Link>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-4">Recent Wallet Transactions</h3>
            {transactions.length === 0 ? (
              <p className="text-gray-500 text-sm">No transactions yet. Start referring friends!</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {transactions.map((tx, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div>
                      <p className="font-bold text-sm text-gray-900">
                        {tx.type === 'referral_reward' ? 'Referral Reward' : 'Withdrawal'}
                      </p>
                      {tx.type === 'referral_reward' && tx.profiles && (
                        <p className="text-xs text-gray-500">From: {tx.profiles.full_name}</p>
                      )}
                      <p className="text-xs text-gray-400">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className={`font-black ${tx.type === 'referral_reward' ? 'text-green-600' : 'text-red-600'}`}>
                      {tx.type === 'referral_reward' ? '+' : '-'}₹{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}