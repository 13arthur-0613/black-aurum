
const TV_BASE = "https://s3.tradingview.com/external-embedding/";

function loadWidget(containerId, fileName, config) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  const widget = document.createElement("script");
  widget.type = "text/javascript";
  widget.src = TV_BASE + fileName;
  widget.async = true;
  widget.innerHTML = JSON.stringify(config);

  container.appendChild(widget);
}

const common = {
  colorTheme: "dark",
  isTransparent: true,
  backgroundColor: "rgba(14,17,22,0)",
  locale: "pt",
  width: "100%"
};

// 1. Ticker global
loadWidget("tickerTape", "embed-widget-ticker-tape.js", {
  ...common,
  displayMode: "adaptive",
  showSymbolLogo: true,
  symbols: [
    { proName: "NASDAQ:AAPL", title: "Apple" },
    { proName: "NASDAQ:MSFT", title: "Microsoft" },
    { proName: "NASDAQ:NVDA", title: "NVIDIA" },
    { proName: "NASDAQ:AMZN", title: "Amazon" },
    { proName: "NASDAQ:GOOGL", title: "Alphabet" },
    { proName: "NASDAQ:META", title: "Meta" },
    { proName: "NASDAQ:TSLA", title: "Tesla" },
    { proName: "NYSE:JPM", title: "JPMorgan" },
    { proName: "NYSE:V", title: "Visa" },
    { proName: "NASDAQ:NFLX", title: "Netflix" },
    { proName: "BINANCE:BTCUSDT", title: "Bitcoin" },
    { proName: "BINANCE:ETHUSDT", title: "Ethereum" },
    { proName: "FX:EURUSD", title: "EUR/USD" },
    { proName: "OANDA:XAUUSD", title: "Gold" }
  ]
});

// 2. Visão geral dos mercados
loadWidget("marketOverview", "embed-widget-market-overview.js", {
  ...common,
  height: 390,
  showChart: true,
  showFloatingTooltip: true,
  tabs: [
    {
      title: "Índices",
      symbols: [
        { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
        { s: "NASDAQ:NDX", d: "Nasdaq 100" },
        { s: "INDEX:DJI", d: "Dow Jones" },
        { s: "INDEX:DEU40", d: "DAX 40" },
        { s: "INDEX:UKX", d: "FTSE 100" },
        { s: "INDEX:CAC40", d: "CAC 40" },
        { s: "INDEX:NKY", d: "Nikkei 225" }
      ]
    },
    {
      title: "Forex",
      symbols: [
        { s: "FX:EURUSD", d: "EUR / USD" },
        { s: "FX:GBPUSD", d: "GBP / USD" },
        { s: "FX:USDJPY", d: "USD / JPY" },
        { s: "FX:USDCHF", d: "USD / CHF" },
        { s: "FX:AUDUSD", d: "AUD / USD" }
      ]
    },
    {
      title: "Cripto",
      symbols: [
        { s: "BINANCE:BTCUSDT", d: "Bitcoin" },
        { s: "BINANCE:ETHUSDT", d: "Ethereum" },
        { s: "BINANCE:BNBUSDT", d: "BNB" },
        { s: "BINANCE:SOLUSDT", d: "Solana" },
        { s: "BINANCE:XRPUSDT", d: "XRP" }
      ]
    },
    {
      title: "Matérias-primas",
      symbols: [
        { s: "OANDA:XAUUSD", d: "Ouro" },
        { s: "OANDA:XAGUSD", d: "Prata" },
        { s: "TVC:USOIL", d: "Petróleo WTI" },
        { s: "TVC:UKOIL", d: "Petróleo Brent" },
        { s: "CAPITALCOM:NATURALGAS", d: "Gás natural" }
      ]
    }
  ],
  support_host: "https://www.tradingview.com"
});

// 3. Gráfico principal interativo
loadWidget("advancedChart", "embed-widget-advanced-chart.js", {
  ...common,
  height: 510,
  autosize: true,
  symbol: "NASDAQ:AAPL",
  interval: "D",
  timezone: "Europe/Lisbon",
  style: "1",
  withdateranges: true,
  hide_side_toolbar: false,
  allow_symbol_change: true,
  save_image: false,
  calendar: false,
  details: true,
  hotlist: true,
  studies: ["STD;Volume"],
  support_host: "https://www.tradingview.com"
});

// 4. Watchlist de empresas e ativos
loadWidget("marketQuotes", "embed-widget-market-quotes.js", {
  ...common,
  height: 540,
  showSymbolLogo: true,
  showFloatingTooltip: true,
  symbolsGroups: [
    {
      name: "Tecnologia",
      symbols: [
        { name: "NASDAQ:AAPL", displayName: "Apple" },
        { name: "NASDAQ:MSFT", displayName: "Microsoft" },
        { name: "NASDAQ:NVDA", displayName: "NVIDIA" },
        { name: "NASDAQ:GOOGL", displayName: "Alphabet" },
        { name: "NASDAQ:AMZN", displayName: "Amazon" },
        { name: "NASDAQ:META", displayName: "Meta" },
        { name: "NASDAQ:AMD", displayName: "AMD" },
        { name: "NASDAQ:AVGO", displayName: "Broadcom" },
        { name: "NASDAQ:ORCL", displayName: "Oracle" },
        { name: "NASDAQ:NFLX", displayName: "Netflix" }
      ]
    },
    {
      name: "Finanças e consumo",
      symbols: [
        { name: "NYSE:JPM", displayName: "JPMorgan" },
        { name: "NYSE:V", displayName: "Visa" },
        { name: "NYSE:MA", displayName: "Mastercard" },
        { name: "NYSE:KO", displayName: "Coca-Cola" },
        { name: "NYSE:MCD", displayName: "McDonald's" },
        { name: "NYSE:WMT", displayName: "Walmart" },
        { name: "NYSE:BRK.B", displayName: "Berkshire Hathaway" }
      ]
    },
    {
      name: "Criptomoedas",
      symbols: [
        { name: "BINANCE:BTCUSDT", displayName: "Bitcoin" },
        { name: "BINANCE:ETHUSDT", displayName: "Ethereum" },
        { name: "BINANCE:SOLUSDT", displayName: "Solana" },
        { name: "BINANCE:XRPUSDT", displayName: "XRP" },
        { name: "BINANCE:BNBUSDT", displayName: "BNB" }
      ]
    }
  ]
});

// 5. Mapa de ações
loadWidget("stockHeatmap", "embed-widget-stock-heatmap.js", {
  ...common,
  exchanges: [],
  dataSource: "SPX500",
  grouping: "sector",
  blockSize: "market_cap_basic",
  blockColor: "change",
  locale: "pt",
  symbolUrl: "",
  hasTopBar: true,
  isZoomEnabled: true,
  hasSymbolTooltip: true,
  width: "100%",
  height: 510
});

// 6. Calendário económico
loadWidget("economicCalendar", "embed-widget-events.js", {
  colorTheme: "dark",
  isTransparent: true,
  width: "100%",
  height: 480,
  locale: "pt",
  importanceFilter: "-1,0,1",
  countryFilter: "us,eu,gb,de,fr,cn,jp,ca,au,ch",
  timeZone: "Europe/Lisbon"
});

// 7. Notícias de mercado
loadWidget("marketNews", "embed-widget-timeline.js", {
  colorTheme: "dark",
  isTransparent: true,
  displayMode: "regular",
  width: "100%",
  height: 470,
  feedMode: "market",
  market: "stock",
  isTransparent: true,
  locale: "pt"
});

// Relógio e data
function updateClock() {
  const now = new Date();
  const clock = document.getElementById("clock");
  const date = document.getElementById("dateText");

  if (clock) {
    clock.textContent = now.toLocaleTimeString("pt-PT", {
      timeZone: "Europe/Lisbon",
      hour12: false
    });
  }

  if (date) {
    date.textContent = now.toLocaleDateString("pt-PT", {
      timeZone: "Europe/Lisbon",
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  }
}

updateClock();
setInterval(updateClock, 1000);

// Menu mobile
const menuButton = document.getElementById("menuButton");
const sidebar = document.getElementById("sidebar");

if (menuButton && sidebar) {
  menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  sidebar.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => sidebar.classList.remove("open"));
  });
}

// Navegação ativa
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    navLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

// Alternar tema
const themeButton = document.getElementById("themeButton");

if (themeButton) {
  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
  });
}

// Pesquisa no glossário
const glossarySearch = document.getElementById("glossarySearch");
const glossaryItems = document.querySelectorAll(".glossary-item");

if (glossarySearch) {
  glossarySearch.addEventListener("input", () => {
    const term = glossarySearch.value.trim().toLocaleLowerCase("pt");

    glossaryItems.forEach(item => {
      const content = item.textContent.toLocaleLowerCase("pt");
      item.style.display = content.includes(term) ? "" : "none";
    });
  });
}
