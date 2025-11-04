// Demo script — manual-only Profit Predictor
// When sharing with students: replace this file with starter comments or an empty file.

(() => {
  // Elements
  const playerProfitEl = document.getElementById("playerProfit");
  const compProfitEl = document.getElementById("compProfit");
  const playerProgress = document.getElementById("playerProgress");
  const compProgress = document.getElementById("compProgress");
  const playerSellBtn = document.getElementById("playerSell");
  const compSellBtn = document.getElementById("compSell");
  const playerInvestBtn = document.getElementById("playerInvest");
  const compInvestBtn = document.getElementById("compInvest");
  const statusEl = document.getElementById("status");
  const feedEl = document.getElementById("feed");
  const goalInput = document.getElementById("goalInput");
  const resetBtn = document.getElementById("resetBtn");
  const playerInvestStateEl = document.getElementById("playerInvestState");
  const compInvestStateEl = document.getElementById("compInvestState");
  const playerCard = document.getElementById("playerCard");
  const compCard = document.getElementById("compCard");

  // State
  let state = {
    goal: Number(goalInput.value) || 50000,
    player: { profit: 0, invested: false },
    comp: { profit: 0, invested: false },
    running: true,
  };

  // Helpers
  const fmt = (n) => n.toLocaleString("en-NG");
  const randInt = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  function pushFeed(text, strong = false) {
    const li = document.createElement("li");
    li.innerHTML = strong ? `<strong>${text}</strong>` : `${text}`;
    feedEl.prepend(li);
  }

  function updateUI() {
    playerProfitEl.textContent = fmt(state.player.profit);
    compProfitEl.textContent = fmt(state.comp.profit);

    const pPct = Math.min((state.player.profit / state.goal) * 100, 100);
    const cPct = Math.min((state.comp.profit / state.goal) * 100, 100);
    playerProgress.style.width = `${pPct}%`;
    compProgress.style.width = `${cPct}%`;

    playerInvestStateEl.textContent = state.player.invested ? "Yes" : "No";
    compInvestStateEl.textContent = state.comp.invested ? "Yes" : "No";
  }

  function checkWinner() {
    if (!state.running) return null;
    if (state.player.profit >= state.goal || state.comp.profit >= state.goal) {
      state.running = false;
      disableControls();
      const winner = state.player.profit >= state.goal ? "player" : "comp";
      if (winner === "player") {
        playerCard.classList.add("winner-glow");
        pushFeed(
          `🎉 Player reached ₦${fmt(state.player.profit)} and won!`,
          true
        );
        statusEl.textContent = "Player wins!";
      } else {
        compCard.classList.add("winner-glow");
        pushFeed(
          `🎉 Competitor reached ₦${fmt(state.comp.profit)} and won!`,
          true
        );
        statusEl.textContent = "Competitor wins!";
      }
      return winner;
    }
    return null;
  }

  function disableControls() {
    playerSellBtn.disabled = true;
    playerInvestBtn.disabled = true;
    compSellBtn.disabled = true;
    compInvestBtn.disabled = true;
  }

  function enableControls() {
    playerSellBtn.disabled = false;
    playerInvestBtn.disabled = false;
    compSellBtn.disabled = false;
    compInvestBtn.disabled = false;
  }

  // Sale range: ₦1,000 — ₦10,000 (keeps it reasonable)
  function performSale(actorKey) {
    if (!state.running) return;
    const actor = state[actorKey];
    let sale = randInt(1000, 10000);

    if (actor.invested) {
      sale *= 2;
      actor.invested = false;
      pushFeed(
        `${
          actorKey === "player" ? "Player" : "Competitor"
        } used investment — sale doubled to ₦${fmt(sale)}.`
      );
    }

    actor.profit += sale;
    pushFeed(
      `${
        actorKey === "player" ? "Player" : "Competitor"
      } sold and earned ₦${fmt(sale)}. Total: ₦${fmt(actor.profit)}.`
    );
    updateUI();
    // update status text
    const lead = state.player.profit - state.comp.profit;
    if (lead > 0) statusEl.textContent = "You're ahead!";
    else if (lead < 0) statusEl.textContent = "Competitor is leading!";
    else statusEl.textContent = "Neck and neck!";
    checkWinner();
  }

  function performInvest(actorKey) {
    if (!state.running) return;
    const actor = state[actorKey];
    const cost = 10000;
    if (actor.invested) {
      pushFeed(
        `${
          actorKey === "player" ? "Player" : "Competitor"
        } already has an active investment.`
      );
      return;
    }
    if (actor.profit < cost) {
      pushFeed(
        `${actorKey === "player" ? "Player" : "Competitor"} doesn't have ₦${fmt(
          cost
        )} to invest.`
      );
      return;
    }
    actor.profit -= cost;
    actor.invested = true;
    pushFeed(
      `${actorKey === "player" ? "Player" : "Competitor"} invested ₦${fmt(
        cost
      )} — next sale will be doubled.`
    );
    updateUI();
  }

  // Event listeners
  playerSellBtn.addEventListener("click", () => performSale("player"));
  compSellBtn.addEventListener("click", () => performSale("comp"));
  playerInvestBtn.addEventListener("click", () => performInvest("player"));
  compInvestBtn.addEventListener("click", () => performInvest("comp"));

  goalInput.addEventListener("change", () => {
    const val = Number(goalInput.value);
    state.goal = val >= 1000 ? val : 1000;
    pushFeed(`Profit goal set to ₦${fmt(state.goal)}.`);
    updateUI();
  });

  resetBtn.addEventListener("click", () => {
    // reset state
    state.player.profit = 0;
    state.comp.profit = 0;
    state.player.invested = false;
    state.comp.invested = false;
    state.running = true;
    playerCard.classList.remove("winner-glow");
    compCard.classList.remove("winner-glow");
    feedEl.innerHTML = "";
    pushFeed(`Game reset. Profit goal: ₦${fmt(state.goal)}.`);
    statusEl.textContent = "Ready — take turns";
    enableControls();
    updateUI();
  });

  // Init
  pushFeed(`Welcome — profit goal: ₦${fmt(state.goal)}.`);
  updateUI();

  // Expose state for debugging if needed
  window.__profitPredictorState = state;
})();
