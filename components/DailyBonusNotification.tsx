"use client";

import { useEffect, useState } from "react";

export default function DailyBonusNotification() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const bonusAwarded = localStorage.getItem('dailyBonusAwarded');
    if (bonusAwarded === 'true') {
      setShow(true);
      localStorage.removeItem('dailyBonusAwarded');
      
      setTimeout(() => {
        setShow(false);
      }, 3000);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className="bg-[#141414] border border-[#262626] rounded-lg p-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <span className="text-black font-bold text-lg">+</span>
          </div>
          <div>
            <div className="text-white font-semibold">Daily Login Bonus</div>
            <div className="text-gray-400 text-sm">+₹100 credits added</div>
          </div>
        </div>
      </div>
    </div>
  );
}
