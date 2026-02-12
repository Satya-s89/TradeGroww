const GROWW_TOKEN = process.env.NEXT_PUBLIC_GROWW_TOKEN;

export async function fetchStockQuote(symbol: string) {
  try {
    const response = await fetch(`https://groww.in/v1/api/stocks_data/v1/accord_hybrid/live_prices/exchange/NSE/segment/CASH/${symbol}`, {
      headers: {
        'Authorization': `Bearer ${GROWW_TOKEN}`,
      },
    });
    
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return null;
  }
}

export async function fetchStockChart(symbol: string, interval: string = '1d', range: string = '1mo') {
  try {
    const response = await fetch(`https://groww.in/v1/api/charting_service/v2/chart/delayed/exchange/NSE/segment/CASH/${symbol}?endDate=${Date.now()}&intervalInMinutes=${interval}&startDate=${Date.now() - 30 * 24 * 60 * 60 * 1000}`, {
      headers: {
        'Authorization': `Bearer ${GROWW_TOKEN}`,
      },
    });
    
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error fetching stock chart:', error);
    return null;
  }
}

export async function searchStocks(query: string) {
  try {
    const response = await fetch(`https://groww.in/v1/api/stocks_data/v1/search/derived/scheme?q=${query}`, {
      headers: {
        'Authorization': `Bearer ${GROWW_TOKEN}`,
      },
    });
    
    if (!response.ok) return [];
    const data = await response.json();
    return data.content || [];
  } catch (error) {
    console.error('Error searching stocks:', error);
    return [];
  }
}
