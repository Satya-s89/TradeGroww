"use client";

import { useEffect, useRef, useState } from "react";
import { createChart, ColorType, CrosshairMode, LineStyle } from "lightweight-charts";
import { fetchStockChart, fetchStockQuote } from "@/lib/groww";
import { 
  MagnifyingGlassIcon,
  PlusIcon,
  AdjustmentsHorizontalIcon,
  Squares2X2Icon,
  PencilSquareIcon,
  TrashIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  ChevronDownIcon,
  MoonIcon,
  EyeIcon,
  CameraIcon,
  ArrowsPointingOutIcon,
  ChevronUpIcon
} from "@heroicons/react/24/outline";

interface StockChartProps {
  symbol: string;
  height?: number;
}

export default function StockChart({ symbol, height = 600 }: StockChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [interval, setInterval] = useState("1M");
  const [stockInfo, setStockInfo] = useState<any>(null);
  const [showIndicators, setShowIndicators] = useState(false);

  useEffect(() => {
    const loadInfo = async () => {
      const data = await fetchStockQuote(symbol);
      setStockInfo(data);
    };
    loadInfo();
  }, [symbol]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#1a1a1a" },
        textColor: "#9ca3af",
      },
      grid: {
        vertLines: { color: "#2a2a2a", style: LineStyle.Dotted },
        horzLines: { color: "#2a2a2a", style: LineStyle.Dotted },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#4a5568",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#374151",
        },
        horzLine: {
          color: "#4a5568",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#374151",
        },
      },
      rightPriceScale: {
        borderColor: "#2a2a2a",
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
      },
      timeScale: {
        borderColor: "#2a2a2a",
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: height,
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: "#00d09c",
      downColor: "#eb5b3c",
      borderVisible: false,
      wickUpColor: "#00d09c",
      wickDownColor: "#eb5b3c",
    });

    const volumeSeries = chart.addHistogramSeries({
      color: "#26a69a",
      priceFormat: {
        type: "volume",
      },
      priceScaleId: "",
    });

    chart.priceScale("").applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    const loadData = async () => {
      const data = await fetchStockChart(symbol);
      if (data?.candles) {
        const formattedData = data.candles.map((candle: any) => ({
          time: candle[0] / 1000,
          open: candle[1],
          high: candle[2],
          low: candle[3],
          close: candle[4],
        }));

        const volumeData = data.candles.map((candle: any) => ({
          time: candle[0] / 1000,
          value: candle[5] || 0,
          color: candle[4] >= candle[1] ? "#00d09c80" : "#eb5b3c80",
        }));

        candlestickSeries.setData(formattedData);
        volumeSeries.setData(volumeData);
        chart.timeScale().fitContent();
      }
    };

    loadData();

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [symbol, height, interval]);

  return (
    <div className="w-full bg-[#1a1a1a] rounded-lg overflow-hidden border border-[#2a2a2a]">
      {/* Tabs */}
      <div className="flex items-center gap-6 px-4 py-3 border-b border-[#2a2a2a]">
        <button className="text-[#eb5b3c] font-semibold text-sm border-b-2 border-[#eb5b3c] pb-3 -mb-3">Chart</button>
        <button className="text-gray-400 font-semibold text-sm hover:text-white">Option chain</button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a2a]">
        <div className="flex items-center gap-3">
          {/* Symbol Search */}
          <div className="flex items-center gap-2 bg-[#252525] rounded px-3 py-1.5">
            <MagnifyingGlassIcon className="w-4 h-4 text-gray-400" />
            <span className="text-white text-sm font-semibold">{symbol}</span>
          </div>
          <button className="p-1.5 hover:bg-[#252525] rounded">
            <PlusIcon className="w-4 h-4 text-gray-400" />
          </button>

          {/* Interval Selector */}
          <div className="flex items-center gap-1 text-xs text-gray-400 ml-2">
            <span className="text-white font-semibold">{symbol}TD</span>
            <span>•</span>
            <span>{interval}</span>
            <span>•</span>
            <span>NSE</span>
          </div>

          {/* Tools */}
          <div className="flex items-center gap-1 ml-4 border-l border-[#2a2a2a] pl-4">
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Intervals">
              <span className="text-gray-400 text-sm font-bold">M</span>
            </button>
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Chart Settings">
              <AdjustmentsHorizontalIcon className="w-4 h-4 text-gray-400" />
            </button>
            <button 
              onClick={() => setShowIndicators(!showIndicators)}
              className="p-1.5 hover:bg-[#252525] rounded flex items-center gap-1" 
              title="Indicators"
            >
              <span className="text-gray-400 text-sm">ƒₓ</span>
              <span className="text-gray-400 text-xs">Indicators</span>
            </button>
            {showIndicators && (
              <div className="absolute top-24 left-64 bg-[#252525] border border-[#2a2a2a] rounded shadow-xl z-50 w-48">
                {["MA", "EMA", "RSI", "MACD", "Bollinger Bands"].map((ind) => (
                  <button
                    key={ind}
                    className="w-full px-3 py-2 text-left text-xs text-gray-300 hover:bg-[#2a2a2a]"
                  >
                    {ind}
                  </button>
                ))}
              </div>
            )}
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Chart Type">
              <Squares2X2Icon className="w-4 h-4 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Drawing Tools">
              <PencilSquareIcon className="w-4 h-4 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Delete">
              <TrashIcon className="w-4 h-4 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Undo">
              <ArrowUturnLeftIcon className="w-4 h-4 text-gray-400" />
            </button>
            <button className="p-1.5 hover:bg-[#252525] rounded" title="Redo">
              <ArrowUturnRightIcon className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 bg-[#252525] hover:bg-[#2a2a2a] rounded text-sm text-gray-300 flex items-center gap-2">
            Save
            <ChevronDownIcon className="w-3 h-3" />
          </button>
          <button className="p-1.5 hover:bg-[#252525] rounded">
            <MoonIcon className="w-4 h-4 text-gray-400" />
          </button>
          <button className="p-1.5 hover:bg-[#252525] rounded">
            <EyeIcon className="w-4 h-4 text-gray-400" />
          </button>
          <button className="p-1.5 hover:bg-[#252525] rounded">
            <CameraIcon className="w-4 h-4 text-gray-400" />
          </button>
          <button className="p-1.5 hover:bg-[#252525] rounded">
            <ArrowsPointingOutIcon className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Price Info */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-[#2a2a2a]">
        {stockInfo && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">O</span>
              <span className="text-sm text-white">{stockInfo.open?.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">H</span>
              <span className="text-sm text-[#00d09c]">{stockInfo.high?.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">L</span>
              <span className="text-sm text-[#eb5b3c]">{stockInfo.low?.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">C</span>
              <span className="text-sm text-white">{stockInfo.close?.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${stockInfo.dayChange >= 0 ? "text-[#00d09c]" : "text-[#eb5b3c]"}`}>
                {stockInfo.dayChange >= 0 ? "+" : ""}{stockInfo.dayChange?.toFixed(2)} ({stockInfo.dayChangePerc >= 0 ? "+" : ""}{stockInfo.dayChangePerc?.toFixed(2)}%)
              </span>
            </div>
          </>
        )}
      </div>

      {/* Buy/Sell Buttons */}
      <div className="absolute left-6 top-32 z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button className="bg-[#2962ff] hover:bg-[#1e4fcc] text-white px-4 py-2 rounded font-semibold text-sm">
            {stockInfo?.ltp?.toFixed(2) || "620.35"}<br/>
            <span className="text-xs">BUY</span>
          </button>
          <span className="text-gray-400 text-xs">0.00</span>
          <button className="bg-[#eb5b3c] hover:bg-[#d14a2d] text-white px-4 py-2 rounded font-semibold text-sm">
            {stockInfo?.ltp?.toFixed(2) || "620.35"}<br/>
            <span className="text-xs">SELL</span>
          </button>
        </div>
        <div className="text-xs text-gray-400">
          Volume <span className="text-[#00d09c]">13.61 M</span>
        </div>
        <button className="p-1 hover:bg-[#252525] rounded w-fit">
          <ChevronUpIcon className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="w-full relative" />
    </div>
  );
}
