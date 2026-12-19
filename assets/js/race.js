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

  const params = new URLSearchParams(window.location.search);
  const postId = params.get("post");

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

  // Nouvelle version du tirage : le même post obtient un classement différent.
  const random = seededRandom(hashString("TTC-NOEL-2026-V2|" + postId));
  const results = lanes.map((lane, index) => ({
    lane,
    runner: lane.querySelector(".runner"),
    name: lane.querySelector(".runner").getAttribute("aria-label"),
    duration: 4.7 + random() * 2.8 + index * 0.0001
  }));

  results.sort((a, b) => a.duration - b.duration);
  const winner = results[0];
  const labels = ["🥇 1re place", "🥈 2e place", "🥉 3e place", "4e place"];
  results.forEach(({ lane, duration }) => {
    lane.style.setProperty("--run-duration", duration.toFixed(3) + "s");
  });

  let resizeTimer = null;
  let finishCount = 0;

  function setDistances() {
    results.forEach(({ lane, runner }) => {
      const track = lane.querySelector(".track");
      const distance = Math.max(0, track.clientWidth - runner.offsetWidth - 8);
      lane.style.setProperty("--run-distance", distance + "px");
    });
  }

  function replay() {
    finishCount = 0;
    winnerPanel.hidden = true;
    root.classList.remove("is-running");

    results.forEach(({ lane, runner }) => {
      lane.querySelector(".rank").textContent = "";
      runner.style.animation = "none";
    });

    void root.offsetWidth;
    setDistances();

    results.forEach(({ runner }) => {
      runner.style.animation = "";
    });

    void root.offsetWidth;
    root.classList.add("is-running");
  }

  // Chaque renne affiche son rang dès la fin de sa propre animation.
  results.forEach(({ lane, runner }) => {
    runner.addEventListener("animationend", (event) => {
      if (event.animationName !== "reindeer-run") return;
      const rank = results.findIndex(item => item.runner === runner);
      lane.querySelector(".rank").textContent = labels[rank];
      finishCount++;

      if (finishCount === results.length) {
        winnerName.textContent = winner.name;
        winnerPanel.hidden = false;
      }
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