import { fetchStockQuote } from './groww';

export interface Position {
  symbol: string;
  quantity: number;
  avgPrice: number;
  exchange: 'NSE' | 'BSE';
}

export interface PortfolioMetrics {
  totalInvestment: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercent: number;
  dayPnL: number;
  dayPnLPercent: number;
}

export interface PositionWithMetrics extends Position {
  ltp: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
  dayPnL: number;
  dayPnLPercent: number;
}

// Calculate individual position metrics
export async function calculatePositionMetrics(position: Position): Promise<PositionWithMetrics> {
  const quote = await fetchStockQuote(position.symbol);
  
  const ltp = quote?.ltp || 0;
  const currentValue = ltp * position.quantity;
  const investedValue = position.avgPrice * position.quantity;
  const pnl = currentValue - investedValue;
  const pnlPercent = (pnl / investedValue) * 100;
  
  const dayChange = quote?.dayChange || 0;
  const dayPnL = dayChange * position.quantity;
  const dayPnLPercent = quote?.dayChangePerc || 0;

  return {
    ...position,
    ltp,
    currentValue,
    pnl,
    pnlPercent,
    dayPnL,
    dayPnLPercent,
  };
}

// Calculate portfolio metrics
export async function calculatePortfolioMetrics(positions: Position[]): Promise<PortfolioMetrics> {
  const positionsWithMetrics = await Promise.all(
    positions.map(pos => calculatePositionMetrics(pos))
  );

  const totalInvestment = positionsWithMetrics.reduce(
    (sum, pos) => sum + (pos.avgPrice * pos.quantity), 0
  );
  
  const currentValue = positionsWithMetrics.reduce(
    (sum, pos) => sum + pos.currentValue, 0
  );
  
  const totalPnL = currentValue - totalInvestment;
  const totalPnLPercent = (totalPnL / totalInvestment) * 100;
  
  const dayPnL = positionsWithMetrics.reduce(
    (sum, pos) => sum + pos.dayPnL, 0
  );
  
  const dayPnLPercent = (dayPnL / totalInvestment) * 100;

  return {
    totalInvestment,
    currentValue,
    totalPnL,
    totalPnLPercent,
    dayPnL,
    dayPnLPercent,
  };
}

// Calculate moving average
export function calculateMA(prices: number[], period: number): number[] {
  const ma: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      ma.push(NaN);
    } else {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      ma.push(sum / period);
    }
  }
  return ma;
}

// Calculate exponential moving average
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);
  
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  ema[period - 1] = sum / period;
  
  for (let i = period; i < prices.length; i++) {
    ema[i] = (prices[i] - ema[i - 1]) * multiplier + ema[i - 1];
  }
  
  return ema;
}

// Calculate RSI (Relative Strength Index)
export function calculateRSI(prices: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  const changes: number[] = [];
  
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }
  
  let avgGain = 0;
  let avgLoss = 0;
  
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) avgGain += changes[i];
    else avgLoss += Math.abs(changes[i]);
  }
  
  avgGain /= period;
  avgLoss /= period;
  
  for (let i = 0; i < changes.length; i++) {
    if (i < period - 1) {
      rsi.push(NaN);
    } else if (i === period - 1) {
      const rs = avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    } else {
      const change = changes[i];
      const gain = change > 0 ? change : 0;
      const loss = change < 0 ? Math.abs(change) : 0;
      
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      
      const rs = avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    }
  }
  
  return rsi;
}

// Calculate MACD (Moving Average Convergence Divergence)
export function calculateMACD(prices: number[]): { macd: number[], signal: number[], histogram: number[] } {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  
  const macd = ema12.map((val, i) => val - ema26[i]);
  const signal = calculateEMA(macd.filter(v => !isNaN(v)), 9);
  const histogram = macd.map((val, i) => val - (signal[i] || 0));
  
  return { macd, signal, histogram };
}

// Calculate Bollinger Bands
export function calculateBollingerBands(prices: number[], period: number = 20, stdDev: number = 2): {
  upper: number[], middle: number[], lower: number[]
} {
  const middle = calculateMA(prices, period);
  const upper: number[] = [];
  const lower: number[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
    } else {
      const slice = prices.slice(i - period + 1, i + 1);
      const mean = middle[i];
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period;
      const std = Math.sqrt(variance);
      
      upper.push(mean + (stdDev * std));
      lower.push(mean - (stdDev * std));
    }
  }
  
  return { upper, middle, lower };
}

// Calculate portfolio diversification (Herfindahl Index)
export function calculateDiversification(positions: PositionWithMetrics[]): number {
  const totalValue = positions.reduce((sum, pos) => sum + pos.currentValue, 0);
  const weights = positions.map(pos => pos.currentValue / totalValue);
  const herfindahl = weights.reduce((sum, w) => sum + Math.pow(w, 2), 0);
  
  // Return diversification score (1 = fully diversified, 0 = concentrated)
  return 1 - herfindahl;
}

// Calculate Sharpe Ratio (simplified)
export function calculateSharpeRatio(returns: number[], riskFreeRate: number = 0.05): number {
  const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  
  return (avgReturn - riskFreeRate) / stdDev;
}

// Calculate portfolio beta
export function calculateBeta(portfolioReturns: number[], marketReturns: number[]): number {
  const n = portfolioReturns.length;
  const portfolioMean = portfolioReturns.reduce((sum, r) => sum + r, 0) / n;
  const marketMean = marketReturns.reduce((sum, r) => sum + r, 0) / n;
  
  let covariance = 0;
  let marketVariance = 0;
  
  for (let i = 0; i < n; i++) {
    covariance += (portfolioReturns[i] - portfolioMean) * (marketReturns[i] - marketMean);
    marketVariance += Math.pow(marketReturns[i] - marketMean, 2);
  }
  
  return covariance / marketVariance;
}

// Calculate Value at Risk (VaR) - Historical method
export function calculateVaR(returns: number[], confidenceLevel: number = 0.95): number {
  const sorted = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel) * sorted.length);
  return Math.abs(sorted[index]);
}

// Calculate maximum drawdown
export function calculateMaxDrawdown(prices: number[]): number {
  let maxDrawdown = 0;
  let peak = prices[0];
  
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > peak) {
      peak = prices[i];
    }
    const drawdown = (peak - prices[i]) / peak;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }
  
  return maxDrawdown * 100;
}
