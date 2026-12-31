const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
const celebration = document.querySelector(".celebration");
const countdown = document.getElementById("countdown");
const countdownText = document.getElementById("countdownText");
const celebrateButton = document.getElementById("celebrateButton");
const wishForm = document.getElementById("wishForm");
const wishInput = document.getElementById("wishInput");
const photoInput = document.getElementById("photoInput");
const photoButton = document.getElementById("photoButton");
const wishButton = document.getElementById("wishButton");
const wishDialog = document.getElementById("wishDialog");
const closeWishButton = document.getElementById("closeWishButton");
const saveStatus = document.getElementById("saveStatus");
const newYearTitle = document.querySelector(".new-year");
const photoRain = document.getElementById("photoRain");
const wishRain = document.getElementById("wishRain");
const trackingButton = document.getElementById("trackingButton");
const trackingVideo = document.getElementById("trackingVideo");
const trackingStatusDot = document.getElementById("trackingStatusDot");

let width = 0;
let height = 0;
let particles = [];
let rockets = [];
let animationFrame = 0;
let cameraTrackX = 0;
let cameraTrackY = 0;
let cameraActive = false;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function projectPoint(x, y, depth = 0) {
  const focalLength = 720;
  const depthScale = 1 + (depth + 0.15) * 0.24;
  const safeDepth = Math.max(depthScale, 0.55);
  const perspective = focalLength / (focalLength + depth * 180);
  const movementScale = cameraActive ? 1 : 0.35;

  return {
    x: width / 2 + (x - width / 2 - cameraTrackX * 26 * movementScale) * safeDepth * perspective,
    y: height / 2 + (y - height / 2 - cameraTrackY * 20 * movementScale) * safeDepth * perspective,
    scale: safeDepth * perspective
  };
}

class Rocket {
  constructor(targetX, targetY, color) {
    this.startX = random(width * 0.12, width * 0.88);
    this.x = this.startX;
    this.y = height + 18;
    this.targetX = targetX;
    this.targetY = targetY;
    this.color = color;
    this.speed = random(10, 14);
    this.depth = random(-0.45, 0.65);
    this.trail = [];
  }

  update() {
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance < this.speed) {
      burst(this.targetX, this.targetY, this.color);
      return false;
    }

    this.trail.push({ x: this.x, y: this.y, life: 1 });
    this.x += cameraTrackX * 0.38;
    this.x += (dx / distance) * this.speed;
    this.y += (dy / distance) * this.speed;
    this.trail = this.trail.filter((point) => {
      point.life -= 0.09;
      return point.life > 0;
    });
    return true;
  }

  draw() {
    const point = projectPoint(this.x, this.y, this.depth);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2.2 * point.scale, 0, Math.PI * 2);
    ctx.fill();

    for (const point of this.trail) {
      const projected = projectPoint(point.x, point.y, this.depth);
      ctx.globalAlpha = point.life;
      ctx.fillRect(projected.x - 1, projected.y - 1, 2 * projected.scale, 2 * projected.scale);
    }
    ctx.globalAlpha = 1;
  }
}

class Particle {
  constructor(x, y, color, angle, speed) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.gravity = random(0.025, 0.06);
    this.drag = random(0.982, 0.992);
    this.life = 1;
    this.decay = random(0.008, 0.018);
    this.size = random(1.2, 2.8);
    this.depth = random(-0.65, 1);
    this.depthSpeed = random(0.001, 0.004);
  }

  update() {
    this.vx *= this.drag;
    this.vy *= this.drag;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.depth += this.depthSpeed;
    this.life -= this.decay;
    return this.life > 0;
  }

  draw() {
    const point = projectPoint(this.x, this.y, this.depth);
    ctx.globalAlpha = Math.max(this.life, 0);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, this.size * point.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function burst(x, y, color) {
  const count = width < 600 ? 55 : 90;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + random(-0.04, 0.04);
    particles.push(new Particle(x, y, color, angle, random(2.2, 7)));
  }

  for (let i = 0; i < 15; i += 1) {
    const angle = random(0, Math.PI * 2);
    particles.push(new Particle(x, y, "#fff7d6", angle, random(1, 4)));
  }
}

function launchFirework() {
  const palette = ["#ffcf70", "#ff6b8a", "#66dcff", "#a77cff", "#62f5a4", "#fff5bd"];
  const color = palette[Math.floor(Math.random() * palette.length)];
  rockets.push(new Rocket(
    random(width * 0.12, width * 0.88) - cameraTrackX * 55,
    random(height * 0.12, height * 0.55),
    color
  ));
}

function animate() {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(5, 7, 19, 0.18)";
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "lighter";

  rockets = rockets.filter((rocket) => {
    rocket.draw();
    return rocket.update();
  });

  particles = particles.filter((particle) => {
    particle.draw();
    return particle.update();
  });

  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  animationFrame = requestAnimationFrame(animate);
}

function startShow() {
  cancelAnimationFrame(animationFrame);
  particles = [];
  rockets = [];
  celebration.classList.remove("visible");
  countdown.classList.remove("done");
  countdown.setAttribute("aria-hidden", "false");
  countdownText.textContent = "3";

  animate();

  let number = 3;
  const countdownInterval = setInterval(() => {
    number -= 1;
    if (number > 0) {
      countdownText.textContent = String(number);
      launchFirework();
    } else {
      clearInterval(countdownInterval);
      countdownText.textContent = "HAPPY!";
      countdown.setAttribute("aria-hidden", "true");

      setTimeout(() => {
        countdown.classList.add("done");
        celebration.classList.add("visible");
      }, 650);

      [0, 180, 360, 540].forEach((delay) => {
        setTimeout(() => {
          launchFirework();
          launchFirework();
        }, delay);
      });
    }
  }, 800);
}

window.addEventListener("resize", resizeCanvas);
celebrateButton.addEventListener("click", startShow);

resizeCanvas();

setInterval(() => {
  if (document.visibilityState === "visible" && celebration.classList.contains("visible")) {
    if (Math.random() > 0.35) launchFirework();
  }
}, 1250);

startShow();

let cameraStream = null;
let faceDetector = null;
let trackingTimer = null;

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const output = document.createElement("canvas");
        const size = 480;
        const scale = Math.min(size / image.width, size / image.height, 1);
        output.width = Math.round(image.width * scale);
        output.height = Math.round(image.height * scale);
        output.getContext("2d").drawImage(image, 0, 0, output.width, output.height);
        resolve(output.toDataURL("image/jpeg", 0.82));
      };
      image.onerror = reject;
      image.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function restoreSavedCard() {
  const saved = JSON.parse(localStorage.getItem("newYearCard") || "null");
  if (!saved) return;

  const photos = Array.isArray(saved.photos)
    ? saved.photos
    : (saved.photo ? [saved.photo] : []);

  if (photos.length) {
    startPhotoRain(photos);
  }

  const wishes = Array.isArray(saved.wishes) ? saved.wishes : [];
  if (wishes.length) startWishRain(wishes);
}

function startPhotoRain(photos) {
  if (!photos.length) return;
  photoRain.replaceChildren();

  const photoCount = Math.min(photos.length * 2, 18);
  for (let i = 0; i < photoCount; i += 1) {
    const image = document.createElement("img");
    const source = photos[i % photos.length];
    image.className = "rain-photo";
    image.src = source;
    image.alt = "";
    image.style.left = `${random(2, 94)}%`;
    image.style.setProperty("--rain-size", `${random(64, 118).toFixed(0)}px`);
    image.style.setProperty("--rain-duration", `${random(8, 15).toFixed(1)}s`);
    image.style.setProperty("--rain-delay", `${random(-12, 0).toFixed(1)}s`);
    image.style.setProperty("--rain-sway", `${random(-180, 180).toFixed(0)}px`);
    image.style.setProperty("--rain-spin", `${random(-25, 25).toFixed(0)}deg`);
    photoRain.appendChild(image);
  }
}

function savePhotos(photos) {
  const saved = JSON.parse(localStorage.getItem("newYearCard") || "{}");
  const firstPhoto = photos[0] || saved.photo || null;
  saved.photos = photos;
  saved.photo = firstPhoto;

  try {
    localStorage.setItem("newYearCard", JSON.stringify(saved));
    return true;
  } catch (error) {
    saveStatus.textContent = "Penyimpanan penuh. Kurangi jumlah atau ukuran foto.";
    return false;
  }
}

function startWishRain(wishes) {
  if (!wishes.length) return;
  wishRain.replaceChildren();

  const wishCount = Math.min(wishes.length * 2, 20);
  for (let i = 0; i < wishCount; i += 1) {
    const item = document.createElement("div");
    item.className = "rain-wish";
    item.textContent = wishes[i % wishes.length];
    item.style.left = `${random(2, 88)}%`;
    item.style.setProperty("--wish-duration", `${random(8, 14).toFixed(1)}s`);
    item.style.setProperty("--wish-delay", `${random(-12, 0).toFixed(1)}s`);
    item.style.setProperty("--wish-sway", `${random(-160, 160).toFixed(0)}px`);
    item.style.setProperty("--wish-spin", `${random(-12, 12).toFixed(0)}deg`);
    item.style.setProperty("--wish-size", `${random(0.72, 0.92).toFixed(2)}rem`);
    wishRain.appendChild(item);
  }
}

photoButton.addEventListener("click", () => {
  photoInput.click();
});

wishButton.addEventListener("click", () => {
  wishDialog.showModal();
  wishInput.focus();
});

closeWishButton.addEventListener("click", () => {
  wishDialog.close();
});

wishForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const wish = wishInput.value.trim();
  if (!wish) return;

  const saved = JSON.parse(localStorage.getItem("newYearCard") || "{}");
  const existingWishes = Array.isArray(saved.wishes) ? saved.wishes : [];
  const wishes = [...existingWishes, wish].slice(-20);
  saved.wishes = wishes;

  try {
    localStorage.setItem("newYearCard", JSON.stringify(saved));
    wishInput.value = "";
    wishDialog.close();
    startWishRain(wishes);
    saveStatus.textContent = "Wish ditambahkan ke hujan wish.";
  } catch (error) {
    saveStatus.textContent = "Wish tidak dapat disimpan.";
  }
});

photoInput.addEventListener("change", async () => {
  const files = Array.from(photoInput.files).slice(0, 12);
  if (!files.length) return;

  try {
    const saved = JSON.parse(localStorage.getItem("newYearCard") || "{}");
    const existingPhotos = Array.isArray(saved.photos)
      ? saved.photos
      : (saved.photo ? [saved.photo] : []);
    const newPhotos = await Promise.all(files.map(compressImage));
    const photos = [...existingPhotos, ...newPhotos].slice(-12);

    if (savePhotos(photos)) {
      startPhotoRain(photos);
      saveStatus.textContent = `${photos.length} foto disimpan dan dijadikan hujan foto.`;
    }
  } catch (error) {
    saveStatus.textContent = "Foto tidak dapat dibaca.";
  }
});

window.addEventListener("pointermove", (event) => {
  if (cameraStream && faceDetector) return;
  const x = ((event.clientX / window.innerWidth) - 0.5) * 10;
  const y = ((event.clientY / window.innerHeight) - 0.5) * 6;
  cameraTrackX = (event.clientX / window.innerWidth) - 0.5;
  cameraTrackY = (event.clientY / window.innerHeight) - 0.5;
  newYearTitle.style.setProperty("--track-x", `${x.toFixed(2)}deg`);
  newYearTitle.style.setProperty("--track-y", `${(-y).toFixed(2)}deg`);
});

async function startCameraTracking() {
  if (!navigator.mediaDevices?.getUserMedia) {
    saveStatus.textContent = "Kamera tidak didukung oleh browser ini.";
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    trackingVideo.srcObject = cameraStream;
    trackingVideo.hidden = true;
    cameraActive = true;
    trackingStatusDot?.classList.add("active");
    trackingButton.setAttribute("aria-label", "Tracking kamera aktif");

    if ("FaceDetector" in window) {
      faceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      trackingTimer = setInterval(trackFace, 120);
      saveStatus.textContent = "Tracking wajah aktif. Gerakkan wajah untuk mengarahkan kembang api.";
    } else {
      saveStatus.textContent = "Kamera aktif. Browser ini menggunakan fallback pergerakan mouse.";
    }
  } catch (error) {
    cameraActive = false;
    saveStatus.textContent = "Izin kamera ditolak atau kamera tidak tersedia.";
  }
}

async function trackFace() {
  if (!faceDetector || trackingVideo.readyState < 2) return;

  try {
    const faces = await faceDetector.detect(trackingVideo);
    if (!faces.length) return;

    const face = faces[0].boundingBox;
    const faceX = face.x + face.width / 2;
    const faceY = face.y + face.height / 2;
    cameraTrackX = faceX / trackingVideo.videoWidth - 0.5;
    cameraTrackY = faceY / trackingVideo.videoHeight - 0.5;
    newYearTitle.style.setProperty("--track-x", `${(cameraTrackX * 12).toFixed(2)}deg`);
    newYearTitle.style.setProperty("--track-y", `${(-cameraTrackY * 8).toFixed(2)}deg`);
  } catch (error) {
    clearInterval(trackingTimer);
  }
}

trackingButton.addEventListener("click", startCameraTracking);

restoreSavedCard();