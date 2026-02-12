"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function FundsPage() {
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
              <Link href="/bids" className="text-gray-400 hover:text-white">Bids</Link>
              <Link href="/funds" className="text-white font-semibold">Funds</Link>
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
        <h2 className="text-2xl font-bold mb-6">Funds</h2>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-6">
            <div className="text-gray-400 text-sm mb-2">Available Balance</div>
            <div className="text-3xl font-bold mb-4">₹{user?.credits?.toFixed(2) || '0.00'}</div>
            <p className="text-sm text-gray-400">Available for trading</p>
          </div>

          <div className="bg-[#141414] border border-[#262626] rounded-lg p-6">
            <div className="text-gray-400 text-sm mb-2">Daily Login Bonus</div>
            <div className="text-3xl font-bold mb-4">₹100</div>
            <p className="text-sm text-gray-400">Login daily to earn credits</p>
          </div>
        </div>

        <div className="bg-[#141414] border border-[#262626] rounded-lg p-8">
          <h3 className="text-xl font-semibold mb-4">How to earn credits</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
              <div>
                <h4 className="font-semibold mb-1">Sign Up Bonus</h4>
                <p className="text-gray-400 text-sm">Get ₹10,000 credits when you create an account</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
              <div>
                <h4 className="font-semibold mb-1">Daily Login</h4>
                <p className="text-gray-400 text-sm">Earn ₹100 credits every day you log in</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
              <div>
                <h4 className="font-semibold mb-1">Trading Profits</h4>
                <p className="text-gray-400 text-sm">Grow your balance by making profitable trades</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
