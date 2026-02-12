"use client";

import FloatingLines from "@/components/FloatingLines";
import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <div style={{ width: '100%', height: '100%', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
        <FloatingLines
          linesGradient={["#1a1a1a","#262626","#404040"]}
          animationSpeed={0.3}
          interactive
          bendRadius={5}
          bendStrength={-0.5}
          mouseDamping={0.05}
          parallax
          parallaxStrength={0.2}
        />
      </div>
      
      <nav className="relative z-20 flex items-center justify-center pt-12">
        <div className="flex items-center justify-between px-8 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full max-w-2xl w-full">
          <div className="text-xl font-bold text-white">TradeGroww</div>
          <div className="flex items-center gap-8">
            <a href="#" className="text-white hover:text-gray-300 transition-colors">Home</a>
            <a href="#" className="text-white hover:text-gray-300 transition-colors">Details</a>
          </div>
        </div>
      </nav>

      <div className="flex min-h-screen items-center justify-center bg-transparent font-sans relative z-10">
        <main className="flex flex-col items-center justify-center gap-8 text-center px-8">
          <h1 className="text-6xl font-bold text-white max-w-4xl leading-tight">
            Trade Smarter, Grow Faster with TradeGroww
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl">
            Experience the power of modern trading with TradeGroww. Smart analytics, real-time insights, and seamless execution.
          </p>
          <div className="flex gap-4">
            <Link href="/signup" className="px-8 py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-200 transition-colors">
              Get Started
            </Link>
            <button className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-full font-semibold hover:bg-white/10 transition-colors">
              Explore
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
