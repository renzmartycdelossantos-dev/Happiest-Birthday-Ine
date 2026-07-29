/* =========================================================
   TULIPS FOR INE — script.js
   Vanilla JS, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Reusable SVG tulip generator
  --------------------------------------------------------- */
  function tulipSVG(color, leafColor) {
    color = color || "var(--tulip-pink)";
    leafColor = leafColor || "var(--leaf)";
    return `
      <svg viewBox="0 0 60 140" xmlns="http://www.w3.org/2000/svg">
        <path d="M30 138 C30 100 30 70 30 40" stroke="${leafColor}" stroke-width="3" fill="none"/>
        <path d="M30 90 C14 96 4 82 10 66 C18 74 22 80 30 84Z" fill="${leafColor}"/>
        <path d="M30 100 C46 106 56 92 50 76 C42 84 38 90 30 94Z" fill="${leafColor}"/>
        <path d="M30 40 C8 40 6 12 20 6 C24 16 24 26 30 34 C36 26 36 16 40 6 C54 12 52 40 30 40Z" fill="${color}"/>
      </svg>`;
  }

  /* ---------------------------------------------------------
     Loading screen
  --------------------------------------------------------- */
  const loadingScreen = document.getElementById("loading-screen");
  window.addEventListener("load", () => {
    setTimeout(() => {
      loadingScreen.classList.add("hide");
    }, 1400);
  });

  /* ---------------------------------------------------------
     Dust particles (ambient)
  --------------------------------------------------------- */
  const dustContainer = document.getElementById("dust-particles");
  if (dustContainer && !prefersReducedMotion) {
    const count = window.innerWidth < 600 ? 12 : 22;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.style.left = Math.random() * 100 + "vw";
      p.style.animationDuration = 10 + Math.random() * 12 + "s";
      p.style.animationDelay = Math.random() * 10 + "s";
      dustContainer.appendChild(p);
    }
  }

  /* ---------------------------------------------------------
     Cover -> open book
  --------------------------------------------------------- */
  const cover = document.getElementById("cover");
  const book = document.getElementById("book");
  const scrapbook = document.getElementById("scrapbook");
  const sfxFlip = document.getElementById("sfx-flip");

  function playSfx(el) {
    if (!el) return;
    try {
      el.currentTime = 0;
      el.play().catch(() => {});
    } catch (e) {}
  }

  book.addEventListener("click", openBook);
  book.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBook(); }
  });

  function openBook() {
    if (book.classList.contains("opening")) return;
    book.classList.add("opening");
    playSfx(sfxFlip);
    setTimeout(() => {
      cover.style.transition = "opacity 0.7s ease";
      cover.style.opacity = "0";
      setTimeout(() => {
        cover.style.display = "none";
        scrapbook.hidden = false;
        initPageDots();
        goToPage(0, "next");
      }, 700);
    }, 900);
  }

  /* ---------------------------------------------------------
     Fill in tulip decorations that live in CSS-generated slots
  --------------------------------------------------------- */
  document.querySelectorAll(".tulip-row").forEach((row) => {
    for (let i = 0; i < 3; i++) {
      const d = document.createElement("div");
      d.className = "tulip-icon";
      d.innerHTML = tulipSVG(i % 2 ? "var(--tulip-pink)" : "var(--tulip-cream)");
      row.appendChild(d);
    }
  });

  const coverTulips = document.getElementById("cover-tulips");
  if (coverTulips) {
    for (let i = 0; i < 3; i++) {
      const d = document.createElement("div");
      d.style.width = "30px";
      d.style.height = "60px";
      d.innerHTML = tulipSVG(i === 1 ? "var(--tulip-cream)" : "var(--accent)");
      coverTulips.appendChild(d);
    }
  }

  /* ---------------------------------------------------------
     Page navigation (paged scrapbook)
  --------------------------------------------------------- */
  const pages = Array.from(document.querySelectorAll(".page"));
  const dotsWrap = document.getElementById("page-dots");
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");
  let currentIndex = 0;

  function initPageDots() {
    dotsWrap.innerHTML = "";
    pages.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "page-dot" + (i === 0 ? " active" : "");
      b.setAttribute("aria-label", "Go to page " + (i + 1));
      b.addEventListener("click", () => goToPage(i, i > currentIndex ? "next" : "prev"));
      dotsWrap.appendChild(b);
    });
    pages.forEach((p, i) => { if (i !== 0) p.hidden = true; });
  }

  function goToPage(index, direction) {
    if (index < 0 || index >= pages.length || index === currentIndex && pages[index].hidden === false && direction === undefined) {
      // still proceed for initial call
    }
    if (index < 0 || index >= pages.length) return;

    const outgoing = pages[currentIndex];
    const incoming = pages[index];
    direction = direction || (index > currentIndex ? "next" : "prev");

    if (outgoing && outgoing !== incoming) {
      playSfx(sfxFlip);
      outgoing.classList.add(direction === "next" ? "leaving-next" : "leaving-prev");
      setTimeout(() => {
        outgoing.hidden = true;
        outgoing.classList.remove("leaving-next", "leaving-prev");
      }, prefersReducedMotion ? 0 : 650);
    }

    incoming.hidden = false;
    incoming.classList.add("entering");
    requestAnimationFrame(() => incoming.classList.remove("entering"));

    currentIndex = index;
    updateDots();
    updateNavButtons();
  }

  function updateDots() {
    Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle("active", i === currentIndex));
  }
  function updateNavButtons() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === pages.length - 1;
  }

  prevBtn.addEventListener("click", () => goToPage(currentIndex - 1, "prev"));
  nextBtn.addEventListener("click", () => goToPage(currentIndex + 1, "next"));

  document.addEventListener("keydown", (e) => {
    if (scrapbook.hidden) return;
    if (e.key === "ArrowRight") goToPage(currentIndex + 1, "next");
    if (e.key === "ArrowLeft") goToPage(currentIndex - 1, "prev");
  });

  // basic touch swipe
  let touchStartX = null;
  document.getElementById("pages-stage").addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  document.getElementById("pages-stage").addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) goToPage(currentIndex + 1, "next");
      else goToPage(currentIndex - 1, "prev");
    }
    touchStartX = null;
  }, { passive: true });

  /* ---------------------------------------------------------
     Background music player (with fade helpers)
  --------------------------------------------------------- */
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicPanel = document.getElementById("music-panel");
  const musicPlayPause = document.getElementById("music-play-pause");
  const musicVolume = document.getElementById("music-volume");
  const musicMinimize = document.getElementById("music-minimize");

  let musicBaseVolume = parseFloat(musicVolume.value);
  let musicDucked = false;
  bgMusic.volume = 0;

  function fadeAudio(audioEl, toVolume, duration) {
    duration = duration || 1000;
    const startVolume = audioEl.volume;
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      audioEl.volume = startVolume + (toVolume - startVolume) * t;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
      fadeAudio(bgMusic, musicDucked ? musicBaseVolume * 0.35 : musicBaseVolume, 900);
      musicToggle.setAttribute("aria-pressed", "true");
      musicToggle.querySelector(".music-label").textContent = "Playing";
      musicPanel.hidden = false;
      musicPlayPause.textContent = "⏸";
      musicPlayPause.setAttribute("aria-label", "Pause background music");
    } else {
      fadeAudio(bgMusic, 0, 500);
      setTimeout(() => bgMusic.pause(), 520);
      musicToggle.setAttribute("aria-pressed", "false");
      musicToggle.querySelector(".music-label").textContent = "Play Music";
      musicPanel.hidden = true;
    }
  });

  musicPlayPause.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
      fadeAudio(bgMusic, musicDucked ? musicBaseVolume * 0.35 : musicBaseVolume, 700);
      musicPlayPause.textContent = "⏸";
      musicPlayPause.setAttribute("aria-label", "Pause background music");
    } else {
      fadeAudio(bgMusic, 0, 500);
      setTimeout(() => bgMusic.pause(), 520);
      musicPlayPause.textContent = "▶";
      musicPlayPause.setAttribute("aria-label", "Resume background music");
    }
  });

  musicVolume.addEventListener("input", () => {
    musicBaseVolume = parseFloat(musicVolume.value);
    if (!musicDucked) bgMusic.volume = musicBaseVolume;
  });

  musicMinimize.addEventListener("click", () => { musicPanel.hidden = true; });

  function duckMusic() {
    musicDucked = true;
    if (!bgMusic.paused) fadeAudio(bgMusic, Math.max(0.02, musicBaseVolume * 0.3), 1000);
  }
  function unduckMusic() {
    musicDucked = false;
    if (!bgMusic.paused) fadeAudio(bgMusic, musicBaseVolume, 1000);
  }

  /* ---------------------------------------------------------
     Voice message custom player
  --------------------------------------------------------- */
  const voiceAudio = document.getElementById("voice-audio");
  const voicePlayBtn = document.getElementById("voice-play");
  const voicePlayIcon = document.getElementById("voice-play-icon");
  const voiceRestart = document.getElementById("voice-restart");
  const vineTrack = document.getElementById("vine-track");
  const vineFill = document.getElementById("vine-fill");
  const vineBud = document.getElementById("vine-bud");
  const voiceCurrent = document.getElementById("voice-current");
  const voiceDuration = document.getElementById("voice-duration");
  const voiceWaveform = document.getElementById("voice-waveform");

  // build waveform bars
  const barCount = 34;
  for (let i = 0; i < barCount; i++) {
    const bar = document.createElement("span");
    const h = 6 + Math.round(Math.random() * 20);
    bar.style.height = h + "px";
    voiceWaveform.appendChild(bar);
  }

  function formatTime(sec) {
    if (!isFinite(sec) || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  voiceAudio.addEventListener("loadedmetadata", () => {
    voiceDuration.textContent = formatTime(voiceAudio.duration);
  });

  function setWaveActive(active) {
    voiceWaveform.querySelectorAll("span").forEach((s, i) => {
      s.classList.toggle("active", active);
      if (active) s.style.animationDelay = (i % 8) * 0.07 + "s";
    });
  }

  function playVoice() {
    // pause music -> duck instead of stop, per spec
    duckMusic();
    voiceAudio.play().catch(() => {});
    voicePlayIcon.textContent = "❚❚";
    voicePlayBtn.setAttribute("aria-label", "Pause voice message");
    setWaveActive(true);
  }
  function pauseVoice() {
    voiceAudio.pause();
    voicePlayIcon.textContent = "▶";
    voicePlayBtn.setAttribute("aria-label", "Play voice message");
    setWaveActive(false);
    unduckMusic();
  }

  voicePlayBtn.addEventListener("click", () => {
    if (voiceAudio.paused) playVoice(); else pauseVoice();
  });

  voiceRestart.addEventListener("click", () => {
    voiceAudio.currentTime = 0;
    if (voiceAudio.paused) playVoice();
  });

  voiceAudio.addEventListener("timeupdate", () => {
    const pct = voiceAudio.duration ? (voiceAudio.currentTime / voiceAudio.duration) * 100 : 0;
    vineFill.style.width = pct + "%";
    vineBud.style.left = pct + "%";
    vineTrack.setAttribute("aria-valuenow", Math.round(pct));
    voiceCurrent.textContent = formatTime(voiceAudio.currentTime);
  });

  voiceAudio.addEventListener("ended", () => {
    voicePlayIcon.textContent = "▶";
    setWaveActive(false);
    unduckMusic();
  });

  function seekFromClientX(clientX) {
    const rect = vineTrack.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    if (voiceAudio.duration) voiceAudio.currentTime = pct * voiceAudio.duration;
  }
  vineTrack.addEventListener("click", (e) => seekFromClientX(e.clientX));
  vineTrack.addEventListener("keydown", (e) => {
    if (!voiceAudio.duration) return;
    if (e.key === "ArrowRight") voiceAudio.currentTime = Math.min(voiceAudio.duration, voiceAudio.currentTime + 5);
    if (e.key === "ArrowLeft") voiceAudio.currentTime = Math.max(0, voiceAudio.currentTime - 5);
  });

  /* ensure only one audio source plays at a time */
  bgMusic.addEventListener("play", () => { /* voice may continue; ducking handles overlap */ });
  voiceAudio.addEventListener("play", () => { /* handled via duckMusic */ });

  /* ---------------------------------------------------------
     Tulip Garden (page 5)
  --------------------------------------------------------- */
  const garden = document.getElementById("garden");
  const bloomMessage = document.getElementById("bloom-message");
  const sfxBloom = document.getElementById("sfx-bloom");
  const bloomMessages = [
    "Thank you for existing.",
    "Stay healthy.",
    "You deserve every beautiful thing.",
    "Your smile lights up rooms.",
    "You are so deeply loved.",
    "Never stop being you."
  ];
  if (garden) {
    bloomMessages.forEach((msg, i) => {
      const btn = document.createElement("button");
      btn.className = "garden-tulip";
      btn.style.animationDelay = i * 0.15 + "s";
      btn.setAttribute("aria-label", "Tulip, click to reveal a message");
      const colors = ["var(--tulip-pink)", "var(--tulip-cream)", "var(--accent)"];
      btn.innerHTML = tulipSVG(colors[i % colors.length]);
      btn.addEventListener("click", () => {
        playSfx(sfxBloom);
        bloomMessage.textContent = msg;
        bloomMessage.classList.remove("show");
        void bloomMessage.offsetWidth;
        bloomMessage.classList.add("show");
      });
      garden.appendChild(btn);
    });
  }

  /* ---------------------------------------------------------
     Letter (page 6)
  --------------------------------------------------------- */
  const letterSeal = document.getElementById("letter-seal");
  const unfoldedLetter = document.getElementById("unfolded-letter");
  const letterTextEl = document.getElementById("letter-text");
  const sfxSeal = document.getElementById("sfx-seal");
  const letterFull = "My dearest Ine,\n\nOur story started in a way I never expected.\n\nBefore you came into my life, I was just focusing on myself, trying to build my future and learn from the things I went through. I never thought that someone would come along and slowly bring a different kind of happiness into my days.\n\nThen I met you, Ine.\n\nIt started with our first conversation on July 12. It wasn't something I planned or expected, but somehow that small moment became the beginning of something meaningful. As we continued talking, I slowly got to know you more, not just the things you show on the surface, but the person you really are.\n\nI noticed how you respect me, how you make time even when you are busy, and how your actions show the kind of person you are. I admired your heart, your faith, and the way you treat people. Little by little, you became someone who brings peace and happiness into my life.\n\nEven though we haven't met physically yet, I feel grateful that our paths crossed. Distance never became the reason to stop appreciating you, because what matters is the connection we built through our conversations, the small updates, the laughs, and the moments we shared.\n\nI don't want to rush anything. I want to continue building myself and the future that I hope to share with someone someday. But I want you to know that meeting you became one of the unexpected blessings in my life.\n\nOur story may still be at the beginning, but I am thankful for every moment that led me here. Thank you for becoming a part of my life, Ine.";

  let letterTyped = false;
  letterSeal.addEventListener("click", () => {
    if (letterSeal.classList.contains("opened")) return;
    letterSeal.classList.add("opened");
    playSfx(sfxSeal);
    setTimeout(() => {
      unfoldedLetter.hidden = false;
      if (!letterTyped) {
        letterTyped = true;
        typeWriter(letterTextEl, letterFull);
      }
    }, prefersReducedMotion ? 0 : 400);
  });

  function typeWriter(el, text) {
    el.textContent = "";
    if (prefersReducedMotion) { el.textContent = text; return; }
    let i = 0;
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.textContent = "|";
    function tick() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        el.appendChild(cursor);
        i++;
        setTimeout(tick, 22);
      } else {
        cursor.remove();
      }
    }
    tick();
  }

  /* ---------------------------------------------------------
     Carousel (page 7)
  --------------------------------------------------------- */
  const carTrack = document.getElementById("car-track");
  const carPrev = document.getElementById("car-prev");
  const carNext = document.getElementById("car-next");
  let carIndex = 0;
  function updateCarousel() {
    const frame = carTrack.querySelector(".car-frame");
    if (!frame) return;
    const frameWidth = frame.getBoundingClientRect().width + 22;
    carTrack.style.transform = `translateX(${-carIndex * frameWidth}px)`;
  }
  if (carNext) {
    carNext.addEventListener("click", () => {
      const max = carTrack.children.length - 1;
      carIndex = Math.min(max, carIndex + 1);
      updateCarousel();
    });
    carPrev.addEventListener("click", () => {
      carIndex = Math.max(0, carIndex - 1);
      updateCarousel();
    });
    window.addEventListener("resize", updateCarousel);
  }

  /* ---------------------------------------------------------
     Wish Jar (page 8)
  --------------------------------------------------------- */
  const jarStars = document.getElementById("jar-stars");
  const wishMessage = document.getElementById("wish-message");
  const wishes = [
    "Wishing you a year full of gentle surprises.",
    "May every sunrise feel like a fresh start.",
    "Hoping laughter finds you often this year.",
    "Sending you courage for whatever's next.",
    "May you always feel as loved as you are.",
    "Here's to more good days than hard ones."
  ];
  if (jarStars) {
    const positions = [
      [30, 190], [60, 150], [95, 210], [130, 140], [160, 190], [110, 90]
    ];
    wishes.forEach((wish, i) => {
      const btn = document.createElement("button");
      btn.className = "jar-star";
      btn.textContent = "✦";
      btn.style.left = positions[i][0] + "px";
      btn.style.top = positions[i][1] + "px";
      btn.style.animationDelay = i * 0.3 + "s";
      btn.setAttribute("aria-label", "Star, tap to reveal a birthday wish");
      btn.addEventListener("click", () => {
        wishMessage.textContent = wish;
        if (!btn.classList.contains("popped")) {
          btn.classList.add("popped");
          setTimeout(() => btn.remove(), 600);
        }
      });
      jarStars.appendChild(btn);
    });
  }

  /* ---------------------------------------------------------
     Final bouquet + falling petals (page 9)
  --------------------------------------------------------- */
  const bouquet = document.getElementById("bouquet");
  if (bouquet) {
    let svg = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">`;
    const colors = ["#D98B9B", "#F5E4C8", "#C98A72", "#D98B9B", "#C8A96A"];
    const positions = [[70,150,-10],[100,160,0],[130,150,10],[85,165,-18],[115,165,18]];
    positions.forEach((pos, i) => {
      svg += `<g transform="translate(${pos[0]},${pos[1]}) rotate(${pos[2]})">
        <path d="M0 40 C0 20 0 10 0 0" stroke="#6F8A65" stroke-width="3" fill="none"/>
        <path d="M0 0 C-16 0 -18 -22 -8 -28 C-4 -20 -4 -12 0 -6 C4 -12 4 -20 8 -28 C18 -22 16 0 0 0Z" fill="${colors[i]}"/>
      </g>`;
    });
    svg += `</svg>`;
    bouquet.innerHTML = svg;
  }

  const fallingPetalsWrap = document.getElementById("falling-petals");
  if (fallingPetalsWrap && !prefersReducedMotion) {
    const petalColors = ["#D98B9B", "#F5E4C8", "#C98A72"];
    for (let i = 0; i < 18; i++) {
      const petal = document.createElement("span");
      petal.style.position = "absolute";
      petal.style.top = "-20px";
      petal.style.left = Math.random() * 100 + "%";
      petal.style.width = "10px";
      petal.style.height = "14px";
      petal.style.borderRadius = "60% 40% 60% 40%";
      petal.style.background = petalColors[i % petalColors.length];
      petal.style.opacity = "0.85";
      petal.style.animation = `petalFall ${6 + Math.random() * 6}s linear ${Math.random() * 6}s infinite`;
      fallingPetalsWrap.appendChild(petal);
    }
    const styleEl = document.createElement("style");
    styleEl.textContent = `@keyframes petalFall{
      0%{ transform: translateY(0) translateX(0) rotate(0deg); opacity:0; }
      10%{ opacity:0.85; }
      100%{ transform: translateY(70vh) translateX(40px) rotate(240deg); opacity:0; }
    }`;
    document.head.appendChild(styleEl);
  }

  /* ---------------------------------------------------------
     Easter egg — hidden tulip -> secret page
  --------------------------------------------------------- */
  const hiddenTulip = document.getElementById("hidden-tulip");
  const secretOverlay = document.getElementById("secret-overlay");
  const secretClose = document.getElementById("secret-close");

  if (hiddenTulip) {
    // reposition randomly per page view for a bit of a hunt
    function repositionHiddenTulip() {
      const top = 20 + Math.random() * 65;
      const left = 4 + Math.random() * 90;
      hiddenTulip.style.top = top + "vh";
      hiddenTulip.style.left = left + "vw";
      hiddenTulip.style.bottom = "auto";
      hiddenTulip.style.right = "auto";
    }
    repositionHiddenTulip();
    nextBtn.addEventListener("click", repositionHiddenTulip);
    prevBtn.addEventListener("click", repositionHiddenTulip);

    hiddenTulip.addEventListener("click", () => {
      secretOverlay.hidden = false;
    });
  }
  secretClose.addEventListener("click", () => { secretOverlay.hidden = true; });
  secretOverlay.addEventListener("click", (e) => {
    if (e.target === secretOverlay) secretOverlay.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !secretOverlay.hidden) secretOverlay.hidden = true;
  });

})();
