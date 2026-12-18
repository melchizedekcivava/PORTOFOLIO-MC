(() => {
  "use strict";

  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----------------------------------------
   * 1. Mobile Navigation Drawer
   * ---------------------------------------- */
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  function setMobileNav(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileNav(!isExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileNav(false));
    });
  }

  /* ----------------------------------------
   * 2. Scroll Reveal & Active Nav Section
   * ---------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = document.querySelectorAll(".nav-desktop .nav-link");
  const trackedSections = [...navLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ----------------------------------------
   * 3. Portfolio Category Filtering
   * ---------------------------------------- */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ----------------------------------------
   * 4. Project Inspection Modal
   * ---------------------------------------- */
  const modal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalImage = document.getElementById("modal-image");
  const modalDiscipline = document.getElementById("modal-discipline");
  const modalYear = document.getElementById("modal-year");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTools = document.getElementById("modal-tools");
  const modalExternalLink = document.getElementById("modal-external-link");
  const modalExternalLabel = document.getElementById("modal-external-label");
  const modalInquireBtn = document.getElementById("modal-inquire-btn");

  let lastFocusedEl = null;

  function openProjectModal(card) {
    if (!modal || !card) return;
    lastFocusedEl = document.activeElement;

    const {
      title = "",
      discipline = "",
      year = "",
      image = "",
      summary = "",
      highlights = "",
      tools = "",
      link = "",
      linkLabel = "Open Project",
    } = card.dataset;

    modalImage.src = image;
    modalImage.alt = title;
    modalDiscipline.textContent = discipline;
    modalYear.textContent = year;
    modalTitle.textContent = title;
    modalSummary.textContent = summary;

    modalHighlights.innerHTML = "";
    highlights
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalHighlights.appendChild(li);
      });

    modalTools.innerHTML = "";
    tools
      .split(",")
      .map((tool) => tool.trim())
      .filter(Boolean)
      .forEach((tool) => {
        const span = document.createElement("span");
        span.textContent = tool;
        modalTools.appendChild(span);
      });

    if (link) {
      modalExternalLink.href = link;
      modalExternalLabel.textContent = linkLabel;
      modalExternalLink.hidden = false;
    } else {
      modalExternalLink.hidden = true;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => openProjectModal(card));
    const trigger = card.querySelector(".project-trigger");
    trigger?.addEventListener("click", (event) => {
      event.stopPropagation();
      openProjectModal(card);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  modalInquireBtn?.addEventListener("click", closeProjectModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProjectModal();
      setMobileNav(false);
    }
  });

  /* ----------------------------------------
   * 5. Interactive Web Audio Studio Deck
   * ---------------------------------------- */
  const canvas = document.getElementById("audio-visualizer");
  const ctx2d = canvas ? canvas.getContext("2d") : null;
  const playBtn = document.getElementById("studio-play-btn");
  const playLabel = document.getElementById("play-label");
  const playIcon = document.getElementById("play-icon");
  const deckStatus = document.getElementById("deck-status");
  const bpmDisplay = document.getElementById("bpm-display");
  const trackPills = document.querySelectorAll(".track-pill");

  const PRESETS = {
    afro: {
      label: "96 BPM · F# Minor",
      bpm: 96,
      chords: [
        [185.0, 220.0, 277.18, 329.63], // F#m7
        [146.83, 185.0, 220.0, 277.18], // Dmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [138.59, 164.81, 207.65, 246.94], // C#m7
      ],
      bass: [92.5, 73.42, 82.41, 69.3],
      wave: "triangle",
    },
    cinematic: {
      label: "82 BPM · D Minor",
      bpm: 82,
      chords: [
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [116.54, 146.83, 174.61, 220.0], // Bbmaj7
        [130.81, 164.81, 196.0, 246.94], // Cmaj7
        [110.0, 130.81, 164.81, 196.0], // Am7
      ],
      bass: [73.42, 58.27, 65.41, 55.0],
      wave: "sawtooth",
    },
    gospel: {
      label: "108 BPM · C Major",
      bpm: 108,
      chords: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23], // G7
      ],
      bass: [130.81, 110.0, 87.31, 98.0],
      wave: "sine",
    },
  };

  let activePresetKey = "afro";
  let audioCtx = null;
  let analyser = null;
  let masterGain = null;
  let isPlaying = false;
  let stepTimer = null;
  let stepIndex = 0;
  let idlePhase = 0;

  function ensureAudioGraph() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.24;

    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
  }

  function triggerKick(time) {
    if (!audioCtx || !masterGain) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    gain.gain.setValueAtTime(0.65, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  function triggerHat(time, accent = false) {
    if (!audioCtx || !masterGain) return;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 7200;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(accent ? 0.16 : 0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start(time);
  }

  function triggerChord(time, notes, waveType, duration) {
    if (!audioCtx || !masterGain) return;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(750, time + duration);

    const chordGain = audioCtx.createGain();
    chordGain.gain.setValueAtTime(0.001, time);
    chordGain.gain.linearRampToValueAtTime(0.18, time + 0.04);
    chordGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(chordGain);
    chordGain.connect(masterGain);

    notes.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.02);
    });
  }

  function triggerBass(time, freq, duration) {
    if (!audioCtx || !masterGain) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.32, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  function runSequencerStep() {
    if (!isPlaying || !audioCtx) return;
    const preset = PRESETS[activePresetKey];
    const eighthMs = (60 / preset.bpm / 2) * 1000;
    const now = audioCtx.currentTime;
    const barStep = stepIndex % 8;
    const chordIdx = Math.floor(stepIndex / 8) % preset.chords.length;

    if (barStep === 0 || barStep === 3 || barStep === 4) {
      triggerKick(now);
    }
    triggerHat(now, barStep % 2 === 0);

    if (barStep === 0) {
      const durationSec = (eighthMs * 7.5) / 1000;
      triggerChord(now, preset.chords[chordIdx], preset.wave, durationSec);
      triggerBass(now, preset.bass[chordIdx], durationSec * 0.85);
    } else if (barStep === 5) {
      triggerBass(now, preset.bass[chordIdx] * 1.5, (eighthMs * 2) / 1000);
    }

    stepIndex += 1;
    stepTimer = window.setTimeout(runSequencerStep, eighthMs);
  }

  function updatePlayUI() {
    if (!playLabel || !playIcon || !deckStatus) return;
    if (isPlaying) {
      playLabel.textContent = "Pause Studio Preview";
      playIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
      deckStatus.textContent = `Playing "${PRESETS[activePresetKey].label}" — live synthesized groove`;
    } else {
      playLabel.textContent = "Play Studio Preview";
      playIcon.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"/>';
      deckStatus.textContent = "Real-time synthesized audio — click Play to audition";
    }
  }

  function startStudioAudio() {
    ensureAudioGraph();
    if (!audioCtx) {
      if (deckStatus) deckStatus.textContent = "Web Audio API unavailable in this browser.";
      return;
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    isPlaying = true;
    stepIndex = 0;
    updatePlayUI();
    runSequencerStep();
  }

  function stopStudioAudio() {
    isPlaying = false;
    if (stepTimer) {
      window.clearTimeout(stepTimer);
      stepTimer = null;
    }
    updatePlayUI();
  }

  playBtn?.addEventListener("click", () => {
    if (isPlaying) {
      stopStudioAudio();
    } else {
      startStudioAudio();
    }
  });

  trackPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const nextPreset = pill.dataset.preset;
      if (!nextPreset || !PRESETS[nextPreset]) return;
      activePresetKey = nextPreset;

      trackPills.forEach((item) => {
        const selected = item === pill;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-checked", String(selected));
      });

      if (bpmDisplay) {
        bpmDisplay.textContent = PRESETS[activePresetKey].label;
      }

      if (isPlaying) {
        stepIndex = 0;
        updatePlayUI();
      }
    });
  });

  function drawVisualizer() {
    if (!ctx2d || !canvas) return;
    const width = canvas.width;
    const height = canvas.height;
    ctx2d.clearRect(0, 0, width, height);

    const barCount = 44;
    const gap = 5;
    const barWidth = (width - gap * (barCount + 1)) / barCount;

    let freqData = null;
    if (isPlaying && analyser) {
      freqData = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(freqData);
    }

    idlePhase += isPlaying ? 0.09 : 0.03;

    for (let i = 0; i < barCount; i += 1) {
      let normalized;
      if (freqData) {
        const idx = Math.min(freqData.length - 1, Math.floor((i / barCount) * (freqData.length * 0.72)));
        normalized = Math.max(0.12, freqData[idx] / 255);
      } else {
        normalized = 0.16 + 0.14 * Math.sin(idlePhase + i * 0.32) + 0.08 * Math.cos(idlePhase * 0.7 - i * 0.18);
      }

      const barHeight = Math.max(8, normalized * (height - 26));
      const x = gap + i * (barWidth + gap);
      const y = (height - barHeight) / 2;

      const grad = ctx2d.createLinearGradient(x, y, x, y + barHeight);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(0.55, "#818cf8");
      grad.addColorStop(1, "#f59e0b");

      ctx2d.fillStyle = grad;
      ctx2d.beginPath();
      if (typeof ctx2d.roundRect === "function") {
        ctx2d.roundRect(x, y, barWidth, barHeight, 4);
      } else {
        ctx2d.rect(x, y, barWidth, barHeight);
      }
      ctx2d.fill();
    }

    window.requestAnimationFrame(drawVisualizer);
  }

  if (ctx2d) {
    drawVisualizer();
  }

  /* ----------------------------------------
   * 6. Copy Contact & Inquiry Form
   * ---------------------------------------- */
  const copyButtons = document.querySelectorAll(".copy-btn[data-copy]");
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = value;
      }
      window.setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");
  const whatsappBtn = document.getElementById("whatsapp-send-btn");

  function validateInquiry() {
    if (!contactForm) return null;
    const name = contactForm.elements.namedItem("name")?.value.trim() || "";
    const email = contactForm.elements.namedItem("email")?.value.trim() || "";
    const service = contactForm.elements.namedItem("service")?.value || "";
    const message = contactForm.elements.namedItem("message")?.value.trim() || "";

    if (!name || !email || !message) {
      if (formFeedback) {
        formFeedback.textContent = "Please fill in your name, email address, and project brief.";
        formFeedback.classList.add("is-error");
      }
      return null;
    }

    if (formFeedback) {
      formFeedback.classList.remove("is-error");
    }

    return { name, email, service, message };
  }

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = validateInquiry();
    if (!data) return;

    const subject = encodeURIComponent(`[Portfolio Inquiry] ${data.service} — ${data.name}`);
    const body = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\nDiscipline: ${data.service}\n\nProject Brief:\n${data.message}`
    );
    window.location.href = `mailto:Melchizedekcivava@gmail.com?subject=${subject}&body=${body}`;

    if (formFeedback) {
      formFeedback.textContent = "Opening your email client with your project brief ready to send.";
    }
  });

  whatsappBtn?.addEventListener("click", () => {
    const data = validateInquiry();
    if (!data) return;

    const text = encodeURIComponent(
      `Hello Melchizedek (MC Light), I'm ${data.name} (${data.email}).\nService: ${data.service}\n\nBrief: ${data.message}`
    );
    window.open(`https://wa.me/254714602536?text=${text}`, "_blank", "noopener,noreferrer");

    if (formFeedback) {
      formFeedback.textContent = "Opening WhatsApp chat with your pre-filled project brief.";
    }
  });
})();
