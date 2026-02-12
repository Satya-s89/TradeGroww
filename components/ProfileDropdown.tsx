"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  PencilIcon, 
  UserIcon, 
  CurrencyDollarIcon, 
  QuestionMarkCircleIcon,
  UserPlusIcon,
  CommandLineIcon,
  BookOpenIcon,
  ArrowRightOnRectangleIcon
} from "@heroicons/react/24/outline";
import { supabase } from "@/lib/supabase";

interface ProfileDropdownProps {
  user: any;
}

export default function ProfileDropdown({ user }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [showModal, setShowModal] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('privacyMode');
    if (saved === 'true') setPrivacyMode(true);
    
    // Generate referral code
    setReferralCode(user?.id?.substring(0, 8).toUpperCase() || 'TRADE001');
  }, [user]);

  const togglePrivacyMode = async () => {
    const newMode = !privacyMode;
    setPrivacyMode(newMode);
    localStorage.setItem('privacyMode', newMode.toString());
    
    // Update in database
    if (user?.id) {
      await supabase
        .from('User')
        .update({ privacyMode: newMode })
        .eq('id', user.id);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    router.push('/login');
  };

  const copyReferralCode = () => {
    navigator.clipboard.writeText(`https://tradegroww.com/ref/${referralCode}`);
    alert('Referral link copied!');
  };

  const shortcuts = [
    { key: 'Ctrl + K', action: 'Quick search' },
    { key: 'B', action: 'Buy stock' },
    { key: 'S', action: 'Sell stock' },
    { key: 'W', action: 'Watchlist' },
    { key: 'H', action: 'Holdings' },
    { key: 'O', action: 'Orders' },
  ];

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 bg-[#262626] rounded-full flex items-center justify-center hover:bg-[#404040] transition-colors"
        >
          <span className="text-white font-semibold">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </span>
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-[#141414] border border-[#262626] rounded-lg shadow-xl z-50">
            <div className="p-6 border-b border-[#262626]">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-lg font-semibold text-white">{user?.name || 'User'}</h3>
                  <p className="text-sm text-gray-400">{user?.email || ''}</p>
                </div>
                <button className="p-2 hover:bg-[#262626] rounded-lg">
                  <PencilIcon className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <div className="p-4 border-b border-[#262626]">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Privacy mode</span>
                <button
                  onClick={togglePrivacyMode}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    privacyMode ? 'bg-white' : 'bg-[#262626]'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-black rounded-full transition-transform ${
                      privacyMode ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="py-2">
              <button 
                onClick={() => setShowModal('console')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <UserIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Console</span>
              </button>
              <button 
                onClick={() => setShowModal('coin')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Coin</span>
              </button>
              <button 
                onClick={() => setShowModal('support')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <QuestionMarkCircleIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Support</span>
              </button>
              <button 
                onClick={() => setShowModal('invite')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <UserPlusIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Invite friends</span>
              </button>
              <button 
                onClick={() => setShowModal('shortcuts')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <CommandLineIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Keyboard shortcuts</span>
              </button>
              <button 
                onClick={() => setShowModal('manual')}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <BookOpenIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">User manual</span>
              </button>
            </div>

            <div className="border-t border-[#262626] py-2">
              <button 
                onClick={handleLogout}
                className="w-full px-6 py-3 flex items-center gap-3 hover:bg-[#1a1a1a] text-left"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white">Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal === 'console' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Account Console</h2>
            <div className="space-y-4">
              <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">User ID</div>
                <div className="text-white font-mono">{user?.id}</div>
              </div>
              <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Account Created</div>
                <div className="text-white">{new Date(user?.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Last Login</div>
                <div className="text-white">{new Date(user?.lastLogin).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal === 'coin' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Your Credits</h2>
            <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-6 text-center">
              <div className="text-4xl font-bold mb-2">₹{user?.credits?.toLocaleString()}</div>
              <div className="text-gray-400">Available Balance</div>
            </div>
            <div className="mt-6 space-y-2 text-sm text-gray-400">
              <p>• Daily login bonus: ₹100</p>
              <p>• Sign up bonus: ₹10,000</p>
              <p>• Earn more by trading</p>
            </div>
          </div>
        </div>
      )}

      {showModal === 'support' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Support</h2>
            <div className="space-y-4">
              <a href="mailto:support@tradegroww.com" className="block bg-[#1a1a1a] border border-[#262626] rounded-lg p-4 hover:bg-[#262626]">
                <div className="font-semibold mb-1">Email Support</div>
                <div className="text-sm text-gray-400">support@tradegroww.com</div>
              </a>
              <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4">
                <div className="font-semibold mb-1">Help Center</div>
                <div className="text-sm text-gray-400">Visit our FAQ section</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal === 'invite' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Invite Friends</h2>
            <p className="text-gray-400 mb-4">Share your referral code and earn ₹500 for each friend who signs up!</p>
            <div className="bg-[#1a1a1a] border border-[#262626] rounded-lg p-4 mb-4">
              <div className="text-sm text-gray-400 mb-2">Your Referral Code</div>
              <div className="text-2xl font-bold text-white font-mono">{referralCode}</div>
            </div>
            <button 
              onClick={copyReferralCode}
              className="w-full py-3 bg-white text-black rounded-lg font-semibold hover:bg-gray-200"
            >
              Copy Referral Link
            </button>
          </div>
        </div>
      )}

      {showModal === 'shortcuts' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Keyboard Shortcuts</h2>
            <div className="space-y-2">
              {shortcuts.map((shortcut) => (
                <div key={shortcut.key} className="flex items-center justify-between py-2 border-b border-[#262626]">
                  <span className="text-gray-400">{shortcut.action}</span>
                  <kbd className="px-3 py-1 bg-[#1a1a1a] border border-[#262626] rounded text-white font-mono text-sm">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showModal === 'manual' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setShowModal(null)}>
          <div className="bg-[#141414] border border-[#262626] rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">User Manual</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Getting Started</h3>
                <p className="text-gray-400">TradeGroww is a virtual trading platform where you can practice stock trading with virtual credits.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">How to Trade</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-400">
                  <li>Add stocks to your watchlist</li>
                  <li>Click Buy/Sell buttons</li>
                  <li>Enter quantity and confirm</li>
                  <li>View your positions in Holdings</li>
                </ol>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Earning Credits</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-400">
                  <li>Sign up bonus: ₹10,000</li>
                  <li>Daily login: ₹100</li>
                  <li>Profitable trades</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
