"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { fetchStockQuote } from "@/lib/groww";
import { ChartBarIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { StarIcon as StarSolidIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { buyStock, sellStock } from "@/lib/credits";
import ProfileDropdown from "@/components/ProfileDropdown";
import DailyBonusNotification from "@/components/DailyBonusNotification";
import { updateUserActivity } from "@/lib/dataCleanup";

interface WatchlistItem {
  id: string;
  symbol: string;
  ltp?: number;
  change?: number;
  changePercent?: number;
}

export default function WatchlistPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'BUY' | 'SELL'>('BUY');
  const [selectedStock, setSelectedStock] = useState<WatchlistItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      router.push('/login');
      return;
    }

    // Update user activity
    updateUserActivity(userId);

    const fetchData = async () => {
      const { data: userData } = await supabase
        .from('User')
        .select('*')
        .eq('id', userId)
        .single();

      setUser(userData);

      const { data: watchlistData } = await supabase
        .from('Watchlist')
        .select('*')
        .eq('userId', userId);

      if (watchlistData && watchlistData.length > 0) {
        const enrichedData = await Promise.all(
          watchlistData.map(async (item) => {
            const quote = await fetchStockQuote(item.symbol);
            return {
              ...item,
              ltp: quote?.ltp || 0,
              change: quote?.dayChange || 0,
              changePercent: quote?.dayChangePerc || 0,
            };
          })
        );
        setWatchlist(enrichedData);
      }

      setLoading(false);
    };

    fetchData();
  }, [router]);

  const handleTrade = (stock: WatchlistItem, type: 'BUY' | 'SELL') => {
    setSelectedStock(stock);
    setModalType(type);
    setQuantity(1);
    setShowModal(true);
  };

  const executeTrade = async () => {
    if (!selectedStock || !user) return;
    
    setProcessing(true);
    const userId = localStorage.getItem('userId');
    
    if (!userId) return;

    try {
      if (modalType === 'BUY') {
        const result = await buyStock(userId, selectedStock.symbol, quantity, selectedStock.ltp || 0);
        if (result.success) {
          alert('Stock purchased successfully!');
          window.location.reload();
        } else {
          alert(result.message);
        }
      } else {
        const result = await sellStock(userId, selectedStock.symbol, quantity, selectedStock.ltp || 0);
        if (result.success) {
          alert('Stock sold successfully!');
          window.location.reload();
        } else {
          alert(result.message);
        }
      }
    } catch (error) {
      alert('Transaction failed');
    } finally {
      setProcessing(false);
      setShowModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <DailyBonusNotification />
      <header className="border-b border-[#262626] bg-[#0a0a0a] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-2xl font-bold">TradeGroww</Link>
            <nav className="flex gap-6">
              <Link href="/watchlist" className="text-white font-semibold">Watchlist</Link>
              <Link href="/holdings" className="text-gray-400 hover:text-white">Holdings</Link>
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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Watchlist</h2>
        </div>

        {watchlist.length === 0 ? (
          <div className="bg-[#141414] border border-[#262626] rounded-2xl p-12 text-center">
            <ChartBarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your watchlist is empty</h3>
            <p className="text-gray-400 mb-6">Add stocks to track their performance</p>
          </div>
        ) : (
          <div className="bg-[#141414] border border-[#262626] rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-[#1a1a1a]">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-gray-400">Symbol</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">LTP</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Change</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">% Change</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((item) => (
                  <tr key={item.id} className="border-t border-[#262626] hover:bg-[#1a1a1a]/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <StarSolidIcon className="w-5 h-5 text-gray-400" />
                      <span className="font-semibold">{item.symbol}</span>
                    </td>
                    <td className="text-right px-6 py-4">₹{item.ltp?.toFixed(2) || '0.00'}</td>
                    <td className={`text-right px-6 py-4 ${item.change && item.change >= 0 ? 'text-white' : 'text-gray-400'}`}>
                      ₹{item.change?.toFixed(2) || '0.00'}
                    </td>
                    <td className={`text-right px-6 py-4 ${item.changePercent && item.changePercent >= 0 ? 'text-white' : 'text-gray-400'}`}>
                      {item.changePercent?.toFixed(2) || '0.00'}%
                    </td>
                    <td className="text-right px-6 py-4">
                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={() => handleTrade(item, 'BUY')}
                          className="px-4 py-2 bg-white text-black rounded-lg text-sm font-semibold hover:bg-gray-200"
                        >
                          Buy
                        </button>
                        <button 
                          onClick={() => handleTrade(item, 'SELL')}
                          className="px-4 py-2 bg-[#262626] text-white rounded-lg text-sm font-semibold hover:bg-[#404040]"
                        >
                          Sell
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {showModal && selectedStock && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#141414] border border-[#262626] rounded-2xl p-8 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">{modalType} {selectedStock.symbol}</h3>
              <button onClick={() => setShowModal(false)}>
                <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-white" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-400 mb-1">Price</div>
                <div className="text-2xl font-bold">₹{selectedStock.ltp?.toFixed(2)}</div>
              </div>

              <div>
                <label className="text-sm text-gray-400 block mb-2">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-full px-4 py-3 bg-[#1a1a1a] border border-[#262626] rounded-lg text-white focus:outline-none focus:border-[#404040]"
                />
              </div>

              <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Total Amount</span>
                  <span className="font-bold">₹{((selectedStock.ltp || 0) * quantity).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Available Balance</span>
                  <span className="font-bold">₹{user?.credits?.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={executeTrade}
                disabled={processing}
                className={`w-full py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 ${
                  modalType === 'BUY' 
                    ? 'bg-white text-black hover:bg-gray-200' 
                    : 'bg-[#262626] text-white hover:bg-[#404040]'
                }`}
              >
                {processing ? 'Processing...' : `${modalType} ${selectedStock.symbol}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
