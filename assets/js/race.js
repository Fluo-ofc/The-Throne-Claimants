(() => {
  "use strict";

  const root = document.getElementById("ttc-noel-course");
  if (!root) return;

  const lanes = Array.from(root.querySelectorAll(".race-lane"));
  const winnerPanel = document.getElementById("winner-panel");
  const winnerName = document.getElementById("winner-name");
  const replayButton = document.getElementById("replay-button");
  const errorPanel = document.getElementById("race-error");

  function showError(message) {
    if (errorPanel) {
      errorPanel.textContent = message;
      errorPanel.hidden = false;
    }
    if (replayButton) replayButton.disabled = true;
  }

  if (lanes.length !== 4 || !winnerPanel || !winnerName || !replayButton) {
    showError("La course n'a pas pu être initialisée. Vérifiez le contenu de la page.");
    return;
  }

  const postId = new URLSearchParams(window.location.search).get("post");
  if (!postId) {
    showError("Identifiant de publication manquant.");
    return;
  }

  // CLASSEMENT MANUEL
  // Change uniquement l'ordre des identifiants ci-dessous.
  // Le premier gagne, le dernier termine quatrième.
  // Identifiants : rudolph, comete, tonnerre, eclair.
  const classementManuel = ["eclair", "tonnerre", "rudolph", "comete"];

  const lanesById = new Map(lanes.map(lane => [lane.dataset.runner, lane]));
  const validRanking =
    classementManuel.length === 4 &&
    new Set(classementManuel).size === 4 &&
    classementManuel.every(id => lanesById.has(id));

  if (!validRanking) {
    showError("Classement manuel invalide. Utilisez une seule fois chacun des quatre identifiants.");
    return;
  }

  const labels = ["🥇 1re place", "🥈 2e place", "🥉 3e place", "4e place"];
  const results = classementManuel.map((id, rank) => {
    const lane = lanesById.get(id);
    const runner = lane.querySelector(".runner");
    if (!runner || !lane.querySelector(".track") || !lane.querySelector(".rank")) {
      return null;
    }
    return {
      lane,
      runner,
      name: runner.getAttribute("aria-label") || id,
      rank,
      duration: 5 + rank * 1.15,
      finished: false,
      fallback: null
    };
  });

  if (results.some(item => !item)) {
    showError("Un élément de la course est manquant dans la page.");
    return;
  }

  results.forEach(item => {
    item.runner.style.setProperty("--run-duration", item.duration.toFixed(2) + "s");
  });

  const winner = results[0];
  let resizeTimer = null;
  let finishCount = 0;

  function setDistances() {
    results.forEach(item => {
      const track = item.lane.querySelector(".track");
      const distance = Math.max(0, track.clientWidth - item.runner.getBoundingClientRect().width);
      item.runner.style.setProperty("--run-distance", distance + "px");
    });
  }

  function finish(item) {
    if (item.finished) return;
    item.finished = true;
    item.runner.classList.add("is-finished");
    window.clearTimeout(item.fallback);
    item.lane.querySelector(".rank").textContent = labels[item.rank];
    finishCount += 1;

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
      item.runner.classList.remove("is-finished");
      item.runner.style.animation = "none";
    });

    // Recalcule la distance avant de relancer les animations.
    setDistances();
    void root.offsetWidth;

    results.forEach(item => {
      item.runner.style.animation = "";
    });
    void root.offsetWidth;

    root.classList.add("is-running");

    // Secours pour afficher le rang même si animationend n'est pas envoyé.
    results.forEach(item => {
      item.fallback = window.setTimeout(
        () => finish(item),
        item.duration * 1000 + 300
      );
    });
  }

  results.forEach(item => {
    item.runner.addEventListener("animationend", event => {
      if (event.target === item.runner && event.animationName === "reindeer-run") {
        finish(item);
      }
    });
  });

  replayButton.addEventListener("click", replay);

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!root.classList.contains("is-running")) setDistances();
    }, 150);
  });

  requestAnimationFrame(replay);
})();
