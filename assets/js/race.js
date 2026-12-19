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

  function hashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let state = seed || 1;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  // Tirage V3 : un classement complet est mélangé pour chaque publication.
  const random = seededRandom(hashString("TTC-NOEL-2026-V3|" + postId));
  const results = lanes.map(lane => ({
    lane,
    runner: lane.querySelector(".runner"),
    name: lane.querySelector(".runner").getAttribute("aria-label"),
    rank: 0,
    duration: 0,
    finished: false,
    fallback: null
  }));

  // Mélange Fisher-Yates : chaque renne peut gagner.
  for (let i = results.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [results[i], results[j]] = [results[j], results[i]];
  }

  // Garantit que ce nouveau tirage diffère de l'ancien classement V2.
  const previousRandom = seededRandom(hashString("TTC-NOEL-2026-V2|" + postId));
  const previousOrder = lanes.map((lane, index) => ({
    lane,
    duration: 4.7 + previousRandom() * 2.8 + index * 0.0001
  })).sort((a, b) => a.duration - b.duration).map(item => item.lane);
  if (results.every((item, index) => item.lane === previousOrder[index])) {
    [results[0], results[1]] = [results[1], results[0]];
  }

  const labels = ["🥇 1re place", "🥈 2e place", "🥉 3e place", "4e place"];
  results.forEach((item, index) => {
    item.rank = index;
    item.duration = 4.8 + index * 0.85 + random() * 0.25;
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