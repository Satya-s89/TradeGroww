"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { calculatePositionMetrics, PositionWithMetrics } from "@/lib/calculations";
import Link from "next/link";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function HoldingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [holdings, setHoldings] = useState<PositionWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalInvested, setTotalInvested] = useState(0);
  const [currentValue, setCurrentValue] = useState(0);
  const [totalPnL, setTotalPnL] = useState(0);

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

      const { data: positions } = await supabase
        .from('Position')
        .select('*')
        .eq('userId', userId);

      if (positions && positions.length > 0) {
        const enriched = await Promise.all(
          positions.map(pos => calculatePositionMetrics(pos))
        );
        setHoldings(enriched);

        const invested = enriched.reduce((sum, p) => sum + (p.avgPrice * p.quantity), 0);
        const current = enriched.reduce((sum, p) => sum + p.currentValue, 0);
        setTotalInvested(invested);
        setCurrentValue(current);
        setTotalPnL(current - invested);
      }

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
              <Link href="/holdings" className="text-white font-semibold">Holdings</Link>
              <Link href="/positions" className="text-gray-400 hover:text-white">Positions</Link>
              <Link href="/orders" className="text-gray-400 hover:text-white">Orders</Link>
              <Link href="/bids" className="text-gray-400 hover:text-white">Bids</Link>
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
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-6">
            <div className="text-gray-400 text-sm mb-2">Total Investment</div>
            <div className="text-2xl font-bold">₹{totalInvested.toFixed(2)}</div>
          </div>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-6">
            <div className="text-gray-400 text-sm mb-2">Current Value</div>
            <div className="text-2xl font-bold">₹{currentValue.toFixed(2)}</div>
          </div>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-6">
            <div className="text-gray-400 text-sm mb-2">Total P&L</div>
            <div className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-white' : 'text-gray-400'}`}>
              ₹{totalPnL.toFixed(2)} ({((totalPnL / totalInvested) * 100).toFixed(2)}%)
            </div>
          </div>
        </div>

        {holdings.length === 0 ? (
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No holdings yet</h3>
            <p className="text-gray-400 mb-6">Start investing to see your portfolio here</p>
            <Link href="/watchlist" className="px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 inline-block">
              Browse Stocks
            </Link>
          </div>
        ) : (
          <div className="bg-[#141414] border border-[#262626] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-[#1a1a1a]">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-400">Symbol</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Qty</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Avg Price</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">LTP</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Current Value</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">P&L</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => (
                  <tr key={holding.symbol} className="border-t border-[#262626] hover:bg-[#1a1a1a]">
                    <td className="px-6 py-4 font-semibold">{holding.symbol}</td>
                    <td className="text-right px-6 py-4">{holding.quantity}</td>
                    <td className="text-right px-6 py-4">₹{holding.avgPrice.toFixed(2)}</td>
                    <td className="text-right px-6 py-4">₹{holding.ltp.toFixed(2)}</td>
                    <td className="text-right px-6 py-4">₹{holding.currentValue.toFixed(2)}</td>
                    <td className={`text-right px-6 py-4 ${holding.pnl >= 0 ? 'text-white' : 'text-gray-400'}`}>
                      ₹{holding.pnl.toFixed(2)} ({holding.pnlPercent.toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
