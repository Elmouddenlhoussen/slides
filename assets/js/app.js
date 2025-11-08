"use strict";

document.addEventListener("DOMContentLoaded", initSliderApp);

function initSliderApp() {
  const fruits = [
    "Pomme",
    "Banane",
    "Orange",
    "Fraise",
    "Kiwi",
    "Mangue",
    "Ananas",
    "Raisin",
    "Pêche",
    "Poire"
  ];

  const fruitNameToImage = {
    pomme: "pomme.jpg",
    banane: "banane.jpg",
    orange: "orange.jpg",
    fraise: "fraise.jpg",
    kiwi: "kiwi.jpg",
    mangue: "mangue.jpg",
    ananas: "ananas.jpg",
    raisin: "raisin.jpg",
    "pêche": "peche.jpg",
    peche: "peche.jpg",
    poire: "poire.jpg"
  };

  const slider = document.getElementById("fruitSlider");
  const track = document.getElementById("sliderTrack");
  const dots = document.getElementById("sliderDots");
  const prevBtn = document.getElementById("sliderPrev");
  const nextBtn = document.getElementById("sliderNext");
  if (!slider || !track || !dots || !prevBtn || !nextBtn) return;

  let state = {
    index: 0,
    startX: 0,
    currentTranslate: 0,
    isDragging: false,
    timer: null
  };

  track.innerHTML = fruits.map(name => {
    const key = name.toLowerCase();
    const src = fruitNameToImage[key] || `${key}.jpg`;
    const alt = `Image de ${name}`;
    return `
      <div class="slide">
        <img src="images/${src}" alt="${alt}" draggable="false" />
        <div class="caption">${name}</div>
      </div>
    `;
  }).join("");

  dots.innerHTML = fruits.map((_, i) => `<div class="dot${i === 0 ? " active" : ""}" data-index="${i}"></div>`).join("");

  const moveTo = (nextIndex) => {
    const last = fruits.length - 1;
    if (last < 0) return;
    state.index = Math.max(0, Math.min(nextIndex, last));
    updateTrackPosition();
    updateDots();
  };

  const updateTrackPosition = () => {
    const width = slider.clientWidth;
    state.currentTranslate = -state.index * width;
    applyTransform();
  };

  const applyTransform = () => {
    track.style.transform = `translate3d(${state.currentTranslate}px, 0, 0)`;
  };

  const updateDots = () => {
    dots.querySelectorAll(".dot").forEach((d, i) => {
      if (i === state.index) d.classList.add("active");
      else d.classList.remove("active");
    });
  };

  prevBtn.onclick = () => { stopAuto(); moveTo(state.index - 1); startAuto(); };
  nextBtn.onclick = () => { stopAuto(); moveTo(state.index + 1); startAuto(); };
  dots.querySelectorAll(".dot").forEach(dot => {
    dot.onclick = () => { stopAuto(); moveTo(parseInt(dot.getAttribute("data-index"), 10)); startAuto(); };
  });

  const onStart = (x) => { state.isDragging = true; state.startX = x; stopAuto(); };
  const onMove = (x) => {
    if (!state.isDragging) return;
    const dx = x - state.startX;
    const width = slider.clientWidth;
    const base = -state.index * width;
    state.currentTranslate = base + dx;
    applyTransform();
  };
  const onEnd = () => {
    if (!state.isDragging) return;
    state.isDragging = false;
    const width = slider.clientWidth;
    const moved = state.currentTranslate + state.index * width;
    if (moved < -width * 0.15) moveTo(state.index + 1);
    else if (moved > width * 0.15) moveTo(state.index - 1);
    else moveTo(state.index);
    startAuto();
  };

  track.addEventListener("pointerdown", (e) => onStart(e.clientX));
  window.addEventListener("pointermove", (e) => onMove(e.clientX));
  window.addEventListener("pointerup", onEnd);
  track.addEventListener("touchstart", (e) => onStart(e.touches[0].clientX), { passive: true });
  track.addEventListener("touchmove", (e) => onMove(e.touches[0].clientX), { passive: true });
  track.addEventListener("touchend", onEnd);

  const startAuto = () => {
    stopAuto();
    state.timer = setInterval(() => {
      moveTo((state.index + 1) % fruits.length);
    }, 4000);
  };
  const stopAuto = () => { if (state.timer) clearInterval(state.timer); state.timer = null; };

  slider.addEventListener("mouseenter", stopAuto);
  slider.addEventListener("mouseleave", startAuto);

  window.addEventListener("resize", updateTrackPosition);

  moveTo(0);
  startAuto();
}