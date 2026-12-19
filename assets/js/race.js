(() => {
  "use strict";

  const root = document.getElementById("ttc-noel-course");
  if (!root) return;

  const lanes = Array.from(root.querySelectorAll(".race-lane"));
  const winnerPanel = document.getElementById("winner-panel");
  const winnerName = document.getElementById("winner-name");
  const replayButton = document.getElementById("replay-button");
  const soundButton = document.getElementById("sound-button");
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
  const classementManuel = ["eclair", "rudolph", "tonnerre", "comete"];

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
    item.lane.style.setProperty("--run-duration", item.duration.toFixed(2) + "s");
  });

  const winner = results[0];
  let resizeTimer = null;
  let finishCount = 0;

  // Ambiance et applaudissements générés localement, sans fichier audio externe.
  let audioContext = null;
  let soundEnabled = false;
  let crowdGain = null;
  let crowdNoise = null;
  let crowdLfo = null;
  let applauseTimer = null;

  function getAudioContext() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function startCrowd() {
    const ctx = getAudioContext();
    if (!ctx || crowdNoise) return;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.55;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 620;
    filter.Q.value = 0.65;
    crowdGain = ctx.createGain();
    crowdGain.gain.value = 0.0001;
    source.connect(filter);
    filter.connect(crowdGain);
    crowdGain.connect(ctx.destination);

    crowdLfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    crowdLfo.frequency.value = 0.22;
    lfoGain.gain.value = 0.0007;
    crowdLfo.connect(lfoGain);
    lfoGain.connect(crowdGain.gain);
    source.start();
    crowdLfo.start();
    crowdGain.gain.setTargetAtTime(0.018, ctx.currentTime, 0.8);
    crowdNoise = source;
  }

  function stopCrowd() {
    if (!audioContext || !crowdNoise) return;
    crowdGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.18);
    const source = crowdNoise;
    const lfo = crowdLfo;
    crowdNoise = null;
    crowdLfo = null;
    window.setTimeout(() => {
      try { source.stop(); } catch (_) {}
      try { lfo.stop(); } catch (_) {}
    }, 900);
  }

  function clap() {
    const ctx = getAudioContext();
    if (!ctx || !soundEnabled) return;
    const now = ctx.currentTime;
    const duration = 0.055 + Math.random() * 0.075;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const fade = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * fade * fade;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 850 + Math.random() * 1500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12 + Math.random() * 0.18, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = Math.random() * 1.6 - 0.8;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(pan);
      pan.connect(ctx.destination);
    } else {
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
    }
    source.start(now);
    source.stop(now + duration);
  }

  function startApplause() {
    if (!soundEnabled || applauseTimer) return;
    const endAt = Date.now() + 4200;
    const playBurst = () => {
      if (!soundEnabled || Date.now() >= endAt) {
        window.clearInterval(applauseTimer);
        applauseTimer = null;
        return;
      }
      const count = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < count; i++) window.setTimeout(clap, Math.random() * 180);
    };
    playBurst();
    applauseTimer = window.setInterval(playBurst, 180);
  }

  function setSoundEnabled(enabled) {
    soundEnabled = enabled;
    if (soundButton) {
      soundButton.setAttribute("aria-pressed", String(enabled));
      soundButton.textContent = enabled ? "🔊　Son activé" : "🔇　Activer le son";
    }
    if (enabled && root.classList.contains("is-running") && finishCount < results.length) startCrowd();
    else stopCrowd();
  }

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      setSoundEnabled(!soundEnabled);
      if (soundEnabled && finishCount === results.length) startApplause();
    });
  }

  function setDistances() {
    results.forEach(item => {
      const track = item.lane.querySelector(".track");
      const distance = Math.max(0, track.clientWidth - item.runner.getBoundingClientRect().width);
      item.lane.style.setProperty("--run-distance", distance + "px");
    });
  }

  function finish(item) {
    if (item.finished) return;
    item.finished = true;
    item.runner.classList.add("is-finished");
    window.clearTimeout(item.fallback);
    item.lane.querySelector(".rank").textContent = labels[item.rank];
    finishCount += 1;
    if (item.rank === 0) {
      stopCrowd();
      startApplause();
    }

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
    if (soundEnabled) startCrowd();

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
