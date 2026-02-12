"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { calculatePositionMetrics, PositionWithMetrics } from "@/lib/calculations";
import Link from "next/link";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function PositionsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [positions, setPositions] = useState<PositionWithMetrics[]>([]);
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

      const { data: positionsData } = await supabase
        .from('Position')
        .select('*')
        .eq('userId', userId);

      if (positionsData && positionsData.length > 0) {
        const enriched = await Promise.all(
          positionsData.map(pos => calculatePositionMetrics(pos))
        );
        setPositions(enriched);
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
              <Link href="/holdings" className="text-gray-400 hover:text-white">Holdings</Link>
              <Link href="/positions" className="text-white font-semibold">Positions</Link>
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
        <h2 className="text-2xl font-bold mb-6">Open Positions</h2>

        {positions.length === 0 ? (
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No open positions</h3>
            <p className="text-gray-400">Your active trading positions will appear here</p>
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
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">P&L</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Day P&L</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos) => (
                  <tr key={pos.symbol} className="border-t border-[#262626] hover:bg-[#1a1a1a]">
                    <td className="px-6 py-4 font-semibold">{pos.symbol}</td>
                    <td className="text-right px-6 py-4">{pos.quantity}</td>
                    <td className="text-right px-6 py-4">₹{pos.avgPrice.toFixed(2)}</td>
                    <td className="text-right px-6 py-4">₹{pos.ltp.toFixed(2)}</td>
                    <td className={`text-right px-6 py-4 ${pos.pnl >= 0 ? 'text-white' : 'text-gray-400'}`}>
                      ₹{pos.pnl.toFixed(2)}
                    </td>
                    <td className={`text-right px-6 py-4 ${pos.dayPnL >= 0 ? 'text-white' : 'text-gray-400'}`}>
                      ₹{pos.dayPnL.toFixed(2)}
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
