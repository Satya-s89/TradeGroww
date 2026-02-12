"use client";

import { useState, useEffect, useRef } from "react";
import { searchStocks } from "@/lib/groww";
import { MagnifyingGlassIcon, AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";

interface SearchResult {
  search_id: string;
  company_name: string;
  nse_scrip_code?: string;
  bse_scrip_code?: string;
}

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState("#");
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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

  const handleSelect = (stock: SearchResult) => {
    setQuery("");
    setShowResults(false);
    // Navigate to stock detail or add to watchlist
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          placeholder="Search stocks..."
          className="w-64 pl-10 pr-20 py-2 bg-[#1a1a1a] border border-[#262626] rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-[#404040]"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <kbd className="px-2 py-0.5 bg-[#262626] border border-[#404040] rounded text-xs text-gray-400">
            Ctrl + K
          </kbd>
          <button className="p-1 hover:bg-[#262626] rounded">
            <AdjustmentsHorizontalIcon className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {showResults && query && (
        <div className="fixed left-0 top-16 w-80 h-[calc(100vh-4rem)] bg-[#141414] border-r border-[#262626] shadow-xl z-40 overflow-hidden">
          {/* Tabs */}
          <div className="flex items-center gap-4 px-4 py-3 border-b border-[#262626] overflow-x-auto">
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

          {/* Results */}
          <div className="overflow-y-auto h-[calc(100%-3rem)]">
            {loading ? (
              <div className="px-4 py-8 text-center text-gray-400">Searching...</div>
            ) : results.length > 0 ? (
              <div>
                {results.map((result) => (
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
                ))}
              </div>
            ) : (
              <div className="px-4 py-8 text-center text-gray-400">
                {query ? "No results found" : "Start typing to search"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
