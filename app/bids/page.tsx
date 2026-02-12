"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function BidsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      const { data: userData } = await supabase
        .from('User')
        .select('*')
        .eq('id', userId)
        .single();

      setUser(userData);
      setLoading(false);
    };

    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-[#262626] bg-[#0a0a0a] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-2xl font-bold">TradeGroww</Link>
            <nav className="flex gap-6">
              <Link href="/watchlist" className="text-gray-400 hover:text-white">Watchlist</Link>
              <Link href="/holdings" className="text-gray-400 hover:text-white">Holdings</Link>
              <Link href="/positions" className="text-gray-400 hover:text-white">Positions</Link>
              <Link href="/orders" className="text-gray-400 hover:text-white">Orders</Link>
              <Link href="/bids" className="text-white font-semibold">Bids</Link>
              <Link href="/funds" className="text-gray-400 hover:text-white">Funds</Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm text-gray-400">Available Balance</div>
              <div className="text-lg font-semibold">₹{user?.credits?.toLocaleString() || '0'}</div>
            </div>
            <ProfileDropdown user={user} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">Pending Bids</h2>

        <div className="bg-[#141414] border border-[#262626] rounded-lg p-12 text-center">
          <h3 className="text-xl font-semibold mb-2">No pending bids</h3>
          <p className="text-gray-400">Your pending orders will appear here</p>
        </div>
      </main>
    </div>
  );
}
