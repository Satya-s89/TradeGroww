# TradeGroww - Virtual Stock Trading Platform

A modern, full-featured virtual stock trading platform built with Next.js, featuring real-time stock data, portfolio management, and advanced trading analytics.

## 🚀 Features

### Trading & Portfolio
- **Real-time Stock Data** - Live prices via Groww API
- **Buy/Sell Stocks** - Execute trades with virtual credits
- **Portfolio Management** - Track holdings, positions, and P&L
- **Watchlist** - Monitor favorite stocks with live updates
- **Order History** - Complete transaction tracking

### Analytics & Charts
- **TradingView Charts** - Professional candlestick charts with volume
- **Technical Indicators** - MA, EMA, RSI, MACD, Bollinger Bands
- **Portfolio Calculations** - Sharpe Ratio, Beta, VaR, Max Drawdown
- **Real-time P&L** - Live profit/loss tracking

### User Features
- **Virtual Credits System** - ₹10,000 signup bonus + ₹100 daily login
- **Privacy Mode** - Hide sensitive financial data
- **Referral System** - Earn ₹500 per referral
- **Keyboard Shortcuts** - Fast navigation (Ctrl+K, B, S, W, H, O)
- **Dark Theme** - Professional trading interface

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **Styling:** Tailwind CSS
- **Charts:** Lightweight Charts (TradingView)
- **3D Graphics:** Three.js
- **Icons:** Heroicons
- **API:** Groww Stock API

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/Satya-s89/TradeGroww.git
cd tradegroww

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Add your Supabase and Groww API credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
NEXT_PUBLIC_GROWW_TOKEN=your_groww_api_token
```

## 📊 Database Schema

### User
- id, name, email, password
- credits (virtual balance)
- lastLogin, createdAt
- privacyMode

### Position
- userId, symbol, quantity, avgPrice
- exchange (NSE/BSE)
- createdAt, updatedAt

### Transaction
- userId, type (BUY/SELL)
- symbol, quantity, price, totalAmount
- timestamp

### Watchlist
- userId, symbol
- createdAt, updatedAt

## 🎯 Key Features Explained

### Credits System
- **Signup Bonus:** ₹10,000 on account creation
- **Daily Login:** ₹100 automatic credit (once per day)
- **Trading:** Earn/lose credits through profitable trades

### Data Cleanup (TTL)
- Transactions: 90 days retention
- Watchlist: 180 days for inactive items
- Closed Positions: 30 days retention
- Inactive Users: 1 year (auto-cleanup)

### Trading Algorithms
- Position metrics calculation
- Portfolio diversification (Herfindahl Index)
- Risk metrics (Sharpe Ratio, Beta, VaR)
- Technical indicators (MA, EMA, RSI, MACD)

## 📱 Pages

- `/` - Landing page
- `/login` - User authentication
- `/signup` - New user registration
- `/watchlist` - Stock watchlist with search
- `/holdings` - Portfolio holdings
- `/positions` - Active trading positions
- `/orders` - Transaction history
- `/bids` - Pending orders
- `/funds` - Account balance & credits

## 🔧 API Routes

- `GET /api/cleanup` - Run data cleanup tasks

## 🎨 UI Components

- **FloatingLines** - Animated background
- **StockChart** - TradingView-style charts
- **SearchQuery** - Stock search with sidebar
- **ProfileDropdown** - User menu with features
- **DailyBonusNotification** - Credit notifications

## 📈 Trading Features

### Buy/Sell Modal
- Real-time price display
- Quantity input
- Total amount calculation
- Balance verification

### Portfolio Metrics
- Total investment
- Current value
- Total P&L (₹ and %)
- Day P&L

### Search & Discovery
- Real-time stock search
- Tabs: Stocks, MF, IPO, Events, ETF
- Recent searches with live prices
- Quick add to watchlist

## 🔐 Security

- Password-based authentication
- Google OAuth integration
- Privacy mode for sensitive data
- Secure API key management

## 📝 License

MIT License - feel free to use for learning and personal projects.

## 👨‍💻 Author

**Satya Srikanth**
- GitHub: [@Satya-s89](https://github.com/Satya-s89)

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📞 Support

For support, email: tradebro2025@gmail.com

---

**Note:** This is a virtual trading platform for educational purposes. No real money is involved.
