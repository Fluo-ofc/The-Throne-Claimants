(() => {
  "use strict";

  const root = document.getElementById("ttc-noel-course");
  if (!root) return;

  const lanes = [...root.querySelectorAll(".race-lane")];
  const winnerPanel = document.getElementById("winner-panel");
  const winnerName = document.getElementById("winner-name");
  const replayButton = document.getElementById("replay-button");
  const errorPanel = document.getElementById("race-error");

  if (lanes.length !== 4 || !winnerPanel || !winnerName || !replayButton) {
    if (errorPanel) errorPanel.hidden = false;
    return;
  }

  const postId = new URLSearchParams(window.location.search).get("post");
  if (!postId) {
    if (errorPanel) errorPanel.hidden = false;
    replayButton.disabled = true;
    replayButton.textContent = "Identifiant de publication manquant";
    return;
  }

  // CLASSEMENT MANUEL
  // Change simplement l'ordre des quatre identifiants ci-dessous.
  // 1er = gagnant, 2e = deuxième, 3e = troisième, 4e = dernier.
  // Identifiants : rudolph, comete, tonnerre, eclair.
  const classementManuel = ["comete", "eclair", "rudolph", "tonnerre"];

  const lanesById = new Map(lanes.map(lane => [lane.dataset.runner, lane]));
  const classementValide =
    classementManuel.length === 4 &&
    new Set(classementManuel).size === 4 &&
    classementManuel.every(id => lanesById.has(id));

  if (!classementValide) {
    if (errorPanel) {
      errorPanel.hidden = false;
      errorPanel.textContent = "Le classement manuel est invalide. Vérifiez les quatre identifiants dans race.js.";
    }
    replayButton.disabled = true;
    return;
  }

  // L'ordre choisi ci-dessus détermine le classement, sans tirage automatique.
  const results = classementManuel.map((id, rank) => {
    const lane = lanesById.get(id);
    const runner = lane.querySelector(".runner");
    return {
      lane,
      runner,
      name: runner.getAttribute("aria-label"),
      rank,
      duration: 4.8 + rank * 0.85,
      finished: false,
      fallback: null
    };
  });

  const labels = ["🥇 1re place", "🥈 2e place", "🥉 3e place", "4e place"];
  results.forEach((item, index) => {
    item.rank = index;
    item.duration = 4.8 + index * 0.85;
    item.lane.style.setProperty("--run-duration", item.duration.toFixed(3) + "s");
  });

  const winner = results[0];
  let resizeTimer = null;
  let finishCount = 0;

  function setDistances() {
    results.forEach(({ lane, runner }) => {
      const track = lane.querySelector(".track");
      const distance = Math.max(0, track.clientWidth - runner.offsetWidth);
      lane.style.setProperty("--run-distance", distance + "px");
    });
  }

  function finish(item) {
    if (item.finished) return;
    item.finished = true;
    window.clearTimeout(item.fallback);
    item.lane.querySelector(".rank").textContent = labels[item.rank];
    finishCount++;

    if (finishCount === results.length) {
      winnerName.textContent = winner.name;
      winnerPanel.hidden = false;
    }
  }

  function replay() {
    finishCount = 0;
    winnerPanel.hidden = true;
    root.classList.remove("is-running");

    results.forEach(item => {
      item.finished = false;
      window.clearTimeout(item.fallback);
      item.lane.querySelector(".rank").textContent = "";
      item.runner.style.animation = "none";
    });

    void root.offsetWidth;
    setDistances();

    results.forEach(item => {
      item.runner.style.animation = "";
    });

    void root.offsetWidth;
    root.classList.add("is-running");

    // Secours si le navigateur ne déclenche pas animationend.
    results.forEach(item => {
      item.fallback = window.setTimeout(
        () => finish(item),
        item.duration * 1000 + 150
      );
    });
  }

  // Le rang apparaît à l'arrêt du renne, dès la fin de son animation.
  results.forEach(item => {
    item.runner.addEventListener("animationend", event => {
      if (event.target !== item.runner || event.animationName !== "reindeer-run") return;
      finish(item);
    });
  });

  replayButton.addEventListener("click", replay);
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!root.classList.contains("is-running")) setDistances();
    }, 120);
  });

  requestAnimationFrame(replay);
})();
