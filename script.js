
(() => {
  "use strict";

  const KEY = "blackAurumDemo_v1";
  const STARTING_BALANCE = 100000;

  const assets = {
    AAPL: {name:"Apple",price:230},
    MSFT: {name:"Microsoft",price:500},
    NVDA: {name:"NVIDIA",price:180},
    TSLA: {name:"Tesla",price:330},
    AMZN: {name:"Amazon",price:220},
    GOOGL: {name:"Alphabet",price:190},
    BTC: {name:"Bitcoin",price:90000},
    ETH: {name:"Ethereum",price:3000}
  };

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && Number.isFinite(data.balance) &&
          data.holdings && Array.isArray(data.history)) {
        return data;
      }
    } catch(e) {}

    return {
      balance:STARTING_BALANCE,
      holdings:{},
      history:[]
    };
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY,JSON.stringify(state));
    } catch(e) {
      alert("Não foi possível guardar a simulação.");
    }
  }

  const money = n => Number(n).toLocaleString("pt-PT",{
    style:"currency",
    currency:"EUR"
  });

  function createInterface() {
    if (document.getElementById("ba-demo-trading")) return;

    const root = document.createElement("section");
    root.id = "ba-demo-trading";
    root.innerHTML = `
      <h2>BLACK AURUM | Trading Lab</h2>
      <p>Ambiente educativo de negociação simulada.</p>

      <div class="ba-trade-section">

        <div class="ba-trade-card">
          <h3>Carteira de demonstração</h3>
          <div class="ba-balance" id="ba-balance"></div>
          <p>Dinheiro virtual disponível</p>
          <div id="ba-equity"></div>
          <button id="ba-reset"
            style="margin-top:15px;padding:10px;background:#282d35;color:white;border:0;border-radius:6px">
            Reiniciar simulação
          </button>
        </div>

        <div class="ba-trade-card">
          <h3>Operações simuladas</h3>

          <label for="ba-symbol">Ativo</label>
          <select id="ba-symbol"></select>

          <label for="ba-quantity">Quantidade</label>
          <input id="ba-quantity" type="number"
            min="0.001" step="0.001" value="1">

          <div id="ba-price" style="margin-top:12px"></div>

          <div class="ba-trade-actions">
            <button class="ba-buy" id="ba-buy">COMPRAR</button>
            <button class="ba-sell" id="ba-sell">VENDER</button>
          </div>
          <p class="ba-disclaimer">
            Operações exclusivamente virtuais. Não são enviadas
            ordens para qualquer mercado.
          </p>
        </div>

        <div class="ba-trade-card">
          <h3>Os meus ativos</h3>
          <div id="ba-holdings"></div>
        </div>

        <div class="ba-trade-card">
          <h3>Histórico de operações</h3>
          <div id="ba-history"></div>
        </div>

      </div>

      <div class="ba-chart-card">
        <h3>Distribuição da carteira</h3>
        <canvas id="ba-pie"></canvas>
        <div id="ba-allocation"></div>
      </div>

      <div class="ba-chart-card">
        <h3>Evolução da carteira</h3>
        <canvas id="ba-line"></canvas>
      </div>
    `;

    const target =
      document.querySelector("#trade") ||
      document.querySelector("#trading") ||
      document.querySelector("main") ||
      document.body;

    target.appendChild(root);

    const select = document.getElementById("ba-symbol");

    Object.entries(assets).forEach(([symbol,asset]) => {
      const option = document.createElement("option");
      option.value = symbol;
      option.textContent = asset.name + " (" + symbol + ")";
      select.appendChild(option);
    });
  }

  function holdingsValue() {
    return Object.entries(state.holdings).reduce(
      (sum,[symbol,quantity]) =>
        sum + quantity * assets[symbol].price,0
    );
  }

  function buy(symbol,quantity) {
    const price = assets[symbol].price;
    const cost = price * quantity;

    if (!Number.isFinite(quantity) || quantity <= 0) {
      alert("Quantidade inválida.");
      return;
    }

    if (cost > state.balance) {
      alert("Saldo virtual insuficiente.");
      return;
    }

    state.balance -= cost;
    state.holdings[symbol] =
      (state.holdings[symbol] || 0) + quantity;

    record("COMPRA",symbol,quantity,cost);
  }

  function sell(symbol,quantity) {
    if (!Number.isFinite(quantity) || quantity <= 0) {
      alert("Quantidade inválida.");
      return;
    }

    const owned = state.holdings[symbol] || 0;

    if (quantity > owned) {
      alert("Não tens unidades suficientes para vender.");
      return;
    }

    const revenue = assets[symbol].price * quantity;

    state.balance += revenue;
    state.holdings[symbol] = owned - quantity;

    if (state.holdings[symbol] === 0) {
      delete state.holdings[symbol];
    }

    record("VENDA",symbol,quantity,revenue);
  }

  function record(type,symbol,quantity,total) {
    state.history.unshift({
      type,
      symbol,
      quantity,
      total,
      date:new Date().toLocaleString("pt-PT")
    });

    state.history = state.history.slice(0,50);

    save();
    render();
  }

  function render() {
    const balance = document.getElementById("ba-balance");
    if (!balance) return;

    balance.textContent = money(state.balance);

    const value = holdingsValue();

    document.getElementById("ba-equity").textContent =
      "Valor dos ativos: " + money(value) +
      " | Património total: " + money(state.balance + value);

    const holdings = document.getElementById("ba-holdings");
    holdings.replaceChildren();

    Object.entries(state.holdings).forEach(([symbol,quantity]) => {
      const row = document.createElement("p");
      row.textContent =
        assets[symbol].name + ": " +
        quantity.toFixed(3) + " unidades — " +
        money(quantity * assets[symbol].price);

      holdings.appendChild(row);
    });

    if (!holdings.children.length) {
      holdings.textContent = "Ainda não tens ativos.";
    }

    const history = document.getElementById("ba-history");
    history.replaceChildren();

    state.history.slice(0,10).forEach(item => {
      const row = document.createElement("p");
      row.textContent =
        item.date + " | " + item.type + " " +
        item.symbol + " | " + item.quantity +
        " | " + money(item.total);

      history.appendChild(row);
    });

    if (!history.children.length) {
      history.textContent = "Ainda não existem operações.";
    }

    drawCharts();
  }

  function drawCharts() {
    if (!window.Chart) {
      document.getElementById("ba-allocation").textContent =
        "Para visualizar os gráficos, é necessário carregar Chart.js.";
      return;
    }

    const pie = document.getElementById("ba-pie");
    const line = document.getElementById("ba-line");

    if (window.baPieChart) window.baPieChart.destroy();
    if (window.baLineChart) window.baLineChart.destroy();

    const labels = Object.keys(state.holdings);
    const values = labels.map(
      symbol => state.holdings[symbol] * assets[symbol].price
    );

    const colors = [
      "#d6b36c","#20c783","#3985dc",
      "#ef626b","#9a78dc","#43b9c6"
    ];

    if (labels.length) {
      window.baPieChart = new Chart(pie,{
        type:"doughnut",
        data:{
          labels,
          datasets:[{
            data:values,
            backgroundColor:colors,
            borderColor:"#08090b",
            borderWidth:3
          }]
        },
        options:{
          responsive:true,
          plugins:{
            legend:{labels:{color:"#eee"}}
          }
        }
      });

      const total = values.reduce((a,b)=>a+b,0);

      document.getElementById("ba-allocation").textContent =
        labels.map((label,i) =>
          label + ": " +
          (values[i]/total*100).toFixed(1) + "%"
        ).join(" | ");
    } else {
      document.getElementById("ba-allocation").textContent =
        "Compra ativos virtuais para ver a distribuição.";
    }

    window.baLineChart = new Chart(line,{
      type:"line",
      data:{
        labels:["Início","Atual"],
        datasets:[{
          label:"Património virtual",
          data:[
            STARTING_BALANCE,
            state.balance + holdingsValue()
          ],
          borderColor:"#d6b36c",
          backgroundColor:"transparent",
          tension:0,
          fill:false,
          pointRadius:4
        }]
      },
      options:{
        responsive:true,
        plugins:{
          legend:{labels:{color:"#eee"}}
        },
        scales:{
          x:{ticks:{color:"#aaa"},grid:{color:"#252930"}},
          y:{ticks:{color:"#aaa"},grid:{color:"#252930"}}
        }
      }
    });
  }

  function initialize() {
    createInterface();

    document.getElementById("ba-buy").onclick = () => {
      buy(
        document.getElementById("ba-symbol").value,
        Number(document.getElementById("ba-quantity").value)
      );
    };

    document.getElementById("ba-sell").onclick = () => {
      sell(
        document.getElementById("ba-symbol").value,
        Number(document.getElementById("ba-quantity").value)
      );
    };

    document.getElementById("ba-reset").onclick = () => {
      if (!confirm("Reiniciar toda a carteira virtual?")) return;

      state = {
        balance:STARTING_BALANCE,
        holdings:{},
        history:[]
      };

      save();
      render();
    };

    document.getElementById("ba-symbol").onchange = event => {
      document.getElementById("ba-price").textContent =
        "Preço ilustrativo: " +
        money(assets[event.target.value].price);
    };

    document.getElementById("ba-symbol").dispatchEvent(
      new Event("change")
    );

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",initialize);
  } else {
    initialize();
  }

})();
