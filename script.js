
document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  // MARKET DATA — DEMONSTRATION ONLY

  const markets = {
    stocks: {
      AAPL: { name: "Apple", price: 230, decimals: 2 },
      NVDA: { name: "NVIDIA", price: 145, decimals: 2 },
      MSFT: { name: "Microsoft", price: 420, decimals: 2 },
      GOOGL: { name: "Alphabet", price: 175, decimals: 2 },
      AMZN: { name: "Amazon", price: 205, decimals: 2 },
      TSLA: { name: "Tesla", price: 350, decimals: 2 }
    },
    crypto: {
      BTC: { name: "Bitcoin", price: 95000, decimals: 2 },
      ETH: { name: "Ethereum", price: 3200, decimals: 2 },
      SOL: { name: "Solana", price: 180, decimals: 2 },
      XRP: { name: "XRP", price: 2.2, decimals: 4 },
      ADA: { name: "Cardano", price: 0.8, decimals: 4 }
    },
    forex: {
      EURUSD: { name: "EUR / USD", price: 1.08, decimals: 5 },
      GBPUSD: { name: "GBP / USD", price: 1.27, decimals: 5 },
      USDJPY: { name: "USD / JPY", price: 150, decimals: 3 },
      AUDUSD: { name: "AUD / USD", price: 0.65, decimals: 5 }
    }
  };

  const intervals = {
    "1m": 60,
    "5m": 300,
    "15m": 900,
    "30m": 1800,
    "1h": 3600,
    "4h": 14400,
    "1d": 86400,
    "1w": 604800
  };

  let currentMarket = "stocks";
  let currentAsset = "AAPL";
  let currentInterval = "1h";
  let chartType = "candle";
  let chart = null;
  let series = null;
  let candles = [];

  // CHART INITIALIZATION

  const chartContainer = $("#chart");

  function initializeChart() {
    if (!chartContainer ||
        !window.LightweightCharts) {
      if (chartContainer) {
        chartContainer.textContent =
          "Chart library unavailable. Please refresh the page.";
      }
      return;
    }

    chart = LightweightCharts.createChart(
      chartContainer,
      {
        width: chartContainer.clientWidth,
        height: chartContainer.clientHeight || 430,

        layout: {
          background: {
            color: "#101116"
          },
          textColor: "#999999"
        },

        grid: {
          vertLines: {
            color: "#202127"
          },
          horzLines: {
            color: "#202127"
          }
        },

        rightPriceScale: {
          borderColor: "#34353d"
        },

        timeScale: {
          borderColor: "#34353d",
          timeVisible: true
        },

        crosshair: {
          mode: LightweightCharts.CrosshairMode.Normal
        },

        handleScroll: true,
        handleScale: true
      }
    );

    renderChart();
  }

  // GENERATE CLEARLY LABELLED DEMONSTRATION DATA

  function generateCandles() {
    const asset = markets[currentMarket][currentAsset];
    const base = asset.price;
    const step = intervals[currentInterval];

    const now = Math.floor(Date.now() / 1000);
    const start =
      Math.floor(now / step) * step - 119 * step;

    let previous = base;
    const result = [];

    for (let i = 0; i < 120; i++) {
      const open = previous;

      const change =
        (Math.random() - 0.49) * base * 0.012;

      const close = Math.max(
        base * 0.1,
        open + change
      );

      const high =
        Math.max(open, close) +
        Math.random() * base * 0.004;

      const low =
        Math.min(open, close) -
        Math.random() * base * 0.004;

      result.push({
        time: start + i * step,
        open,
        high,
        low,
        close
      });

      previous = close;
    }

    return result;
  }

  // RENDER CHART

  function renderChart() {
    if (!chart) return;

    if (series) {
      chart.removeSeries(series);
      series = null;
    }

    candles = generateCandles();

    const asset = markets[currentMarket][currentAsset];

    if (chartType === "candle") {
      series = chart.addCandlestickSeries({
        upColor: "#28b982",
        downColor: "#e45b65",
        borderUpColor: "#28b982",
        borderDownColor: "#e45b65",
        wickUpColor: "#28b982",
        wickDownColor: "#e45b65",
        priceFormat: {
          type: "price",
          precision: asset.decimals,
          minMove: Math.pow(10, -asset.decimals)
        }
      });

      series.setData(candles);

    } else {
      series = chart.addLineSeries({
        color: "#d6b56d",
        lineWidth: 2,
        priceFormat: {
          type: "price",
          precision: asset.decimals,
          minMove: Math.pow(10, -asset.decimals)
        }
      });

      series.setData(
        candles.map(item => ({
          time: item.time,
          value: item.close
        }))
      );
    }

    chart.timeScale().fitContent();

    updatePriceDisplay();
  }

  function updatePriceDisplay() {
    const asset = markets[currentMarket][currentAsset];

    const last = candles[candles.length - 1];

    if ($("#assetName")) {
      $("#assetName").textContent =
        asset.name + " · " + currentAsset;
    }

    if ($("#price")) {
      $("#price").textContent =
        last.close.toFixed(asset.decimals) +
        " · DEMONSTRATION";
    }
  }

  // MARKET SELECTOR

  function updateAssetOptions() {
    const selector = $("#asset");

    if (!selector) return;

    selector.innerHTML = "";

    Object.entries(markets[currentMarket]).forEach(
      ([symbol, data]) => {
        const option = document.createElement("option");

        option.value = symbol;
        option.textContent =
          data.name + " · " + symbol;

        selector.appendChild(option);
      }
    );

    currentAsset =
      Object.keys(markets[currentMarket])[0];

    selector.value = currentAsset;

    renderChart();
  }

  const marketSelector = $("#marketType");

  if (marketSelector) {
    marketSelector.addEventListener("change", event => {
      currentMarket = event.target.value;
      updateAssetOptions();
    });
  }

  const assetSelector = $("#asset");

  if (assetSelector) {
    assetSelector.addEventListener("change", event => {
      currentAsset = event.target.value;
      renderChart();
    });
  }

  // CHART TYPES

  $$(".type-btn").forEach(button => {
    button.addEventListener("click", () => {
      chartType = button.dataset.type;

      $$(".type-btn").forEach(item =>
        item.classList.remove("active")
      );

      button.classList.add("active");

      renderChart();
    });
  });

  // TIME INTERVALS

  $$(".intervals button").forEach(button => {
    button.addEventListener("click", () => {
      currentInterval = button.dataset.interval;

      $$(".intervals button").forEach(item =>
        item.classList.remove("active")
      );

      button.classList.add("active");

      renderChart();
    });
  });

  // WATCHLIST SEARCH

  const watchSearch = $("#watchSearch");

  if (watchSearch) {
    watchSearch.addEventListener("input", () => {
      const query = watchSearch.value.toLowerCase();

      $$(".watch-row").forEach(row => {
        row.style.display =
          row.textContent.toLowerCase().includes(query)
            ? "grid"
            : "none";
      });
    });
  }

  // GLOSSARY SEARCH

  const glossarySearch = $("#glossarySearch");

  if (glossarySearch) {
    glossarySearch.addEventListener("input", () => {
      const query =
        glossarySearch.value.toLowerCase();

      $$("#glossaryItems article").forEach(item => {
        item.style.display =
          item.textContent.toLowerCase().includes(query)
            ? ""
            : "none";
      });
    });
  }

  // LIGHT / DARK THEME

  const themeButton = $("#themeToggle");

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      document.body.classList.toggle("light-theme");

      const isLight =
        document.body.classList.contains("light-theme");

      themeButton.textContent =
        isLight ? "☀" : "◐";
    });
  }

  // SIDEBAR ACTIVE NAVIGATION

  $$(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      $$(".nav-link").forEach(item =>
        item.classList.remove("active")
      );

      link.classList.add("active");
    });
  });

  // CHART RESIZING

  if (chart && chartContainer) {
    const resizeObserver = new ResizeObserver(() => {
      if (!chart) return;

      chart.applyOptions({
        width: chartContainer.clientWidth,
        height: chartContainer.clientHeight
      });
    });

    resizeObserver.observe(chartContainer);
  }

  // START PLATFORM

  if (marketSelector) {
    marketSelector.value = currentMarket;
  }

  updateAssetOptions();
  initializeChart();

  console.log(
    "BLACK AURUM initialized — demonstration environment."
  );
});
