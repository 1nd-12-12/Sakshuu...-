const $ = (s) => document.querySelector(s);
const screens = [...document.querySelectorAll(".screen")];
const bgMusic = $("#backgroundMusic");
const memoryMusic = $("#memoryMusic");
const musicToggle = $("#musicToggle");
const musicStatus = $("#musicStatus");
const musicDot = document.querySelector(".music-dot");
let bgWanted = false;
let currentSong = -1;

const songs = ["assets/song1.mp3", "assets/song2.mp3", "assets/song3.mp3"];
const captions = ["The first little spark", "A beautiful little pause", "The golden little thing"];

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateMusicUI(label, playing) {
  musicStatus.textContent = label;
  musicDot.classList.toggle("playing", playing);
  musicToggle.textContent = playing ? "Ⅱ" : "♫";
}

async function startBackground() {
  if (currentSong !== -1) return;
  try {
    await bgMusic.play();
    bgWanted = true;
    updateMusicUI("Background melody", true);
  } catch {
    bgWanted = false;
    updateMusicUI("Tap ♫ for music", false);
  }
}

function stopBackground() {
  bgMusic.pause();
  updateMusicUI("Music paused", false);
}

async function playMemorySong(index) {
  const hint = $("#songHint");
  if (currentSong === index && !memoryMusic.paused) {
    memoryMusic.pause();
    currentSong = -1;
    hint.textContent = "Song paused. Choose another memory or resume the background melody.";
    if (bgWanted) startBackground();
    else updateMusicUI("A little melody", false);
    return;
  }
  memoryMusic.pause();
  memoryMusic.src = songs[index];
  memoryMusic.load();
  currentSong = index;
  bgMusic.pause();
  try {
    await memoryMusic.play();
    updateMusicUI(`Memory song ${index + 1} playing`, true);
    hint.textContent = `Now playing: ${captions[index]}. Background music is paused.`;
  } catch {
    currentSong = -1;
    hint.textContent = "Could not play this song. Check that the MP3 filename is correct and try again.";
    updateMusicUI("Audio unavailable", false);
  }
}

memoryMusic.addEventListener("ended", () => {
  currentSong = -1;
  if (bgWanted) startBackground();
  else updateMusicUI("A little melody", false);
  $("#songHint").textContent = "That was a little memory. Choose another song whenever you like.";
});

musicToggle.addEventListener("click", async () => {
  if (currentSong !== -1 && !memoryMusic.paused) {
    memoryMusic.pause();
    currentSong = -1;
  }
  if (!bgMusic.paused) {
    bgWanted = false;
    stopBackground();
  } else {
    bgWanted = true;
    await startBackground();
  }
});

$("#openSurprise").addEventListener("click", async () => {
  bgWanted = true;
  await startBackground();
  showScreen("reveal");
  const target = "SAKSHUUUUU";
  const output = $("#nameReveal");
  output.textContent = "";
  let i = 0;
  const type = () => {
    if (i < target.length) {
      output.textContent += target[i++];
      setTimeout(type, 180);
    }
  };
  setTimeout(type, 350);
});

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.next));
});

document.querySelectorAll(".play-song").forEach(button => {
  button.addEventListener("click", () => playMemorySong(Number(button.dataset.song)));
});

document.querySelectorAll(".photo-frame").forEach((frame, index) => {
  frame.addEventListener("click", () => {
    const img = frame.querySelector("img");
    $("#modalImage").src = img.src;
    $("#modalCaption").textContent = captions[index];
    $("#photoModal").classList.add("open");
    $("#photoModal").setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  $("#photoModal").classList.remove("open");
  $("#photoModal").setAttribute("aria-hidden", "true");
}
$("#modalClose").addEventListener("click", closeModal);
$("#photoModal").addEventListener("click", e => {
  if (e.target.id === "photoModal") closeModal();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

$("#giftBox").addEventListener("click", () => {
  const box = $("#giftBox");
  if (box.classList.contains("opened")) return;
  box.classList.add("opened");
  $("#giftInstruction").textContent = "A little something, just for you...";
  setTimeout(() => {
    $("#giftMessage").classList.remove("hidden");
    $("#giftNext").classList.remove("hidden");
    $("#giftInstruction").textContent = "Surprise unlocked ✨";
  }, 650);
});

$("#replay").addEventListener("click", () => {
  memoryMusic.pause();
  memoryMusic.currentTime = 0;
  currentSong = -1;
  bgMusic.pause();
  bgMusic.currentTime = 0;
  bgWanted = false;
  $("#giftBox").classList.remove("opened");
  $("#giftMessage").classList.add("hidden");
  $("#giftNext").classList.add("hidden");
  $("#giftInstruction").textContent = "Tap the box to unwrap your surprise";
  $("#nameReveal").textContent = "";
  updateMusicUI("A little melody", false);
  showScreen("welcome");
});

// Gentle floating golden particles; no external library required.
const canvas = $("#particles");
const ctx = canvas.getContext("2d");
let particles = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({ length: Math.min(65, Math.floor(innerWidth / 7)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.5 + .35,
    speed: Math.random() * .28 + .08,
    alpha: Math.random() * .55 + .15
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of particles) {
    p.y -= p.speed;
    if (p.y < -5) { p.y = innerHeight + 5; p.x = Math.random() * innerWidth; }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(225,190,112,${p.alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(drawParticles);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawParticles();
