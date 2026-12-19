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

  // La valeur "post" doit être l'identifiant unique du message Forumactif.
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("post");

  if (!postId) {
    if (errorPanel) errorPanel.hidden = false;
    replayButton.disabled = true;
    replayButton.textContent = "Identifiant de publication manquant";
    return;
  }

  // Hash stable : même identifiant = même graine sur tous les appareils.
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

  // Tirage unique au chargement. Aucune valeur n'est recalculée au replay.
  const random = seededRandom(hashString("TTC-NOEL-2026|" + postId));
  const results = lanes.map((lane, index) => ({
    lane,
    name: lane.querySelector(".runner").getAttribute("aria-label"),
    duration: 4.7 + random() * 2.8 + index * 0.0001
  }));

  results.sort((a, b) => a.duration - b.duration);
  const winner = results[0];
  results.forEach(({ lane, duration }) => {
    lane.style.setProperty("--run-duration", duration.toFixed(3) + "s");
  });
  const longestDuration = Math.max(...results.map(item => item.duration));

  let finishTimer = null;
  let resizeTimer = null;

  function setDistances() {
    // Mesure la piste après mise en page, pour arrêter chaque renne avant le drapeau.
    results.forEach(({ lane }) => {
      const track = lane.querySelector(".track");
      const runner = lane.querySelector(".runner");
      const distance = Math.max(0, track.clientWidth - runner.offsetWidth - 8);
      lane.style.setProperty("--run-distance", distance + "px");
    });
  }

  function replay() {
    window.clearTimeout(finishTimer);
    winnerPanel.hidden = true;
    root.classList.remove("is-running");

    results.forEach(({ lane }) => {
      lane.querySelector(".rank").textContent = "";
      lane.querySelector(".runner").style.animation = "none";
    });

    // Force le navigateur à réinitialiser les animations.
    void root.offsetWidth;
    setDistances();

    results.forEach(({ lane }) => {
      lane.querySelector(".runner").style.animation = "";
    });

    void root.offsetWidth;
    root.classList.add("is-running");

    finishTimer = window.setTimeout(() => {
      const labels = ["🥇 1re place", "🥈 2e place", "🥉 3e place", "4e place"];
      results.forEach(({ lane }, index) => {
        lane.querySelector(".rank").textContent = labels[index];
      });
      winnerName.textContent = winner.name;
      winnerPanel.hidden = false;
    }, longestDuration * 1000 + 250);
  }

  replayButton.addEventListener("click", replay);
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!root.classList.contains("is-running")) setDistances();
    }, 120);
  });

  // Lancer la course dès que la page est prête.
  requestAnimationFrame(replay);
})();