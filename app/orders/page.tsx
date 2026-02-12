"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import ProfileDropdown from "@/components/ProfileDropdown";

interface Transaction {
  id: string;
  type: 'BUY' | 'SELL';
  symbol: string;
  quantity: number;
  price: number;
  totalAmount: number;
  timestamp: string;
}

export default function OrdersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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

      const { data: txns } = await supabase
        .from('Transaction')
        .select('*')
        .eq('userId', userId)
        .order('timestamp', { ascending: false });

      if (txns) {
        setTransactions(txns);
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
              <Link href="/positions" className="text-gray-400 hover:text-white">Positions</Link>
              <Link href="/orders" className="text-white font-semibold">Orders</Link>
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
        <h2 className="text-2xl font-bold mb-6">Order History</h2>

        {transactions.length === 0 ? (
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
            <p className="text-gray-400 mb-6">Your transaction history will appear here</p>
            <Link href="/watchlist" className="px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200 inline-block">
              Start Trading
            </Link>
          </div>
        ) : (
          <div className="bg-[#141414] border border-[#262626] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-[#1a1a1a]">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-400">Date & Time</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-400">Type</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-400">Symbol</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Qty</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Price</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn.id} className="border-t border-[#262626] hover:bg-[#1a1a1a]">
                    <td className="px-6 py-4 text-gray-400">
                      {new Date(txn.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded text-xs font-semibold ${
                        txn.type === 'BUY' ? 'bg-white text-black' : 'bg-gray-700 text-white'
                      }`}>
                        {txn.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold">{txn.symbol}</td>
                    <td className="text-right px-6 py-4">{txn.quantity}</td>
                    <td className="text-right px-6 py-4">₹{txn.price.toFixed(2)}</td>
                    <td className="text-right px-6 py-4 font-semibold">₹{txn.totalAmount.toFixed(2)}</td>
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
