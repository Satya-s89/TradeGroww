"use client";

import { useState, useEffect, useRef } from "react";
import { searchStocks, fetchStockQuote } from "@/lib/groww";
import { MagnifyingGlassIcon, ChartBarIcon, TrashIcon, EllipsisHorizontalIcon, AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";
import { addToWatchlist } from "@/lib/dataCleanup";

interface SearchResult {
  search_id: string;
  company_name: string;
  nse_scrip_code?: string;
  bse_scrip_code?: string;
}

interface StockData extends SearchResult {
  ltp?: number;
  change?: number;
  changePercent?: number;
}

export default function SearchQuery() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentStocks, setRecentStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [hoveredStock, setHoveredStock] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("#");
  const searchRef = useRef<HTMLDivElement>(null);

  const tabs = ["#", "MF", "IPO", "Events", "Brands", "ETF", "G-Secs"];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const loadRecent = async () => {
      const saved = localStorage.getItem("recentStocks");
      if (saved) {
        const symbols = JSON.parse(saved);
        const enriched = await Promise.all(
          symbols.map(async (stock: SearchResult) => {
            const quote = await fetchStockQuote(stock.nse_scrip_code || stock.bse_scrip_code || "");
            return {
              ...stock,
              ltp: quote?.ltp,
              change: quote?.dayChange,
              changePercent: quote?.dayChangePerc,
            };
          })
        );
        setRecentStocks(enriched);
      }
    };
    loadRecent();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await searchStocks(query);
      setResults(data.slice(0, 20));
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = async (stock: SearchResult) => {
    const recent = JSON.parse(localStorage.getItem("recentStocks") || "[]");
    const filtered = recent.filter((s: SearchResult) => s.search_id !== stock.search_id);
    const updated = [stock, ...filtered].slice(0, 16);
    localStorage.setItem("recentStocks", JSON.stringify(updated));
    
    const userId = localStorage.getItem('userId');
    if (userId) {
      await addToWatchlist(userId, stock.nse_scrip_code || stock.bse_scrip_code || '');
    }
    
    setQuery("");
    setShowResults(false);
    window.location.reload();
  };

  const handleDelete = (stockId: string) => {
    const recent = JSON.parse(localStorage.getItem("recentStocks") || "[]");
    const filtered = recent.filter((s: SearchResult) => s.search_id !== stockId);
    localStorage.setItem("recentStocks", JSON.stringify(filtered));
    setRecentStocks(recentStocks.filter(s => s.search_id !== stockId));
  };

  return (
    <div className="w-full" ref={searchRef}>
      <div className="relative mb-4">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          placeholder="Search eg: infy bse, nifty fut, index fund, etc"
          className="w-full pl-12 pr-20 py-3 bg-[#141414] border border-[#262626] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#404040]"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <kbd className="px-2 py-1 bg-[#262626] border border-[#404040] rounded text-xs text-gray-400">
            Ctrl + K
          </kbd>
          <button className="p-1 hover:bg-[#262626] rounded">
            <AdjustmentsHorizontalIcon className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {showResults && query && (
        <div className="fixed left-0 top-16 w-96 h-[calc(100vh-4rem)] bg-[#141414] border-r border-[#262626] shadow-xl z-50 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#262626] overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded text-sm whitespace-nowrap ${
                  activeTab === tab
                    ? "bg-white text-black font-semibold"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="overflow-y-auto h-[calc(100%-3.5rem)]">
            {loading ? (
              <div className="px-4 py-8 text-center text-gray-500">Searching...</div>
            ) : results.length > 0 ? (
              results.map((result) => (
                <button
                  key={result.search_id}
                  onClick={() => handleSelect(result)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#1a1a1a] border-b border-[#262626] text-left"
                >
                  <div className="flex-1">
                    <div className="font-semibold text-white text-sm">
                      {result.nse_scrip_code || result.bse_scrip_code}
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {result.company_name}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 ml-2">
                    {result.nse_scrip_code ? "NSE" : "BSE"}
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-gray-500">No results found</div>
            )}
          </div>
        </div>
      )}

      <div className="bg-[#141414] border border-[#262626] rounded-lg">
        <div className="px-4 py-3 border-b border-[#262626] flex items-center justify-between">
          <span className="text-sm text-gray-400">Watchlist 1 ({recentStocks.length} / 250)</span>
          <button className="text-sm text-white hover:text-gray-300">+ New group</button>
        </div>
        
        <div className="divide-y divide-[#262626]">
          {recentStocks.map((stock) => (
            <div 
              key={stock.search_id} 
              className="px-4 py-3 flex items-center justify-between hover:bg-[#1a1a1a] relative"
              onMouseEnter={() => setHoveredStock(stock.search_id)}
              onMouseLeave={() => setHoveredStock(null)}
            >
              <div className="flex items-center gap-2 flex-1">
                <span className="text-gray-600 text-xs">::</span>
                <div className="font-semibold text-white">
                  {stock.nse_scrip_code || stock.bse_scrip_code}
                  {stock.bse_scrip_code && <span className="text-xs text-gray-500 ml-2">BSE</span>}
                </div>
              </div>

              {hoveredStock === stock.search_id && (
                <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-[#1a1a1a] border border-[#262626] rounded-lg px-2 py-1 shadow-lg z-10">
                  <button className="p-2 bg-white hover:bg-gray-200 rounded text-black font-semibold text-xs">
                    B
                  </button>
                  <button className="p-2 bg-white hover:bg-gray-200 rounded text-black font-semibold text-xs">
                    S
                  </button>
                  <button className="p-2 hover:bg-[#262626] rounded">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-[#262626] rounded">
                    <ChartBarIcon className="w-4 h-4 text-gray-400" />
                  </button>
                  <button 
                    onClick={() => handleDelete(stock.search_id)}
                    className="p-2 hover:bg-[#262626] rounded"
                  >
                    <TrashIcon className="w-4 h-4 text-gray-400" />
                  </button>
                  <button className="p-2 hover:bg-[#262626] rounded">
                    <EllipsisHorizontalIcon className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-4 text-sm">
                <span className={stock.change && stock.change >= 0 ? "text-white" : "text-gray-400"}>
                  {stock.change?.toFixed(2)}
                </span>
                <span className={stock.changePercent && stock.changePercent >= 0 ? "text-white" : "text-gray-400"}>
                  {stock.changePercent?.toFixed(2)}%
                </span>
                <span className="font-semibold text-white w-20 text-right">
                  {stock.ltp?.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
