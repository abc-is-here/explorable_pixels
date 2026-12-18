const microCanvas = document.getElementById("microscopeCanvas");
const mCtx = microCanvas.getContext("2d");
const zoomSlider = document.getElementById("zoomSlider");
const zoomVal = document.getElementById("zoomVal");
let subpixelMode = "pentile";

const rSlider = document.getElementById("rSlider");
const gSlider = document.getElementById("gSlider");
const bSlider = document.getElementById("bSlider");

const flCanvas = document.getElementById("flashLagCanvas");
const flCtx = flCanvas.getContext("2d");
let barX = 0;
let showAlignLine = false;

function setSubpixelMode(mode) {
  subpixelMode = mode;
  document
    .getElementById("btn-pentile")
    .classList.toggle("active", mode === "pentile");
  document
    .getElementById("btn-stripe")
    .classList.toggle("active", mode === "stripe");
  drawMicroscope();
}

function drawMicroscope() {
  const zoom = parseInt(zoomSlider.value, 10);
  zoomVal.textContent = zoom + "x";
  const w = microCanvas.width;
  const h = microCanvas.height;

  mCtx.fillStyle = "#050608";
  mCtx.fillRect(0, 0, w, h);

  if (zoom <= 4) {
    mCtx.fillStyle = "#facc15";
    mCtx.beginPath();
    mCtx.arc(w / 2, h / 2, 65 + zoom * 50, 0, Math.PI * 2);
    mCtx.fill();

    mCtx.fillStyle = "#050608";
    mCtx.font = "bold 18px system-ui";
    mCtx.textAlign = "center";
    return;
  }

  const cellSize = zoom * 1.35;
  const cols = Math.ceil(w / cellSize) + 2;
  const rows = Math.ceil(h / cellSize) + 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellSize;
      const y = r * cellSize;

      if (subpixelMode === "stripe") {
        const sw = cellSize * 0.28;
        mCtx.fillStyle = "rgb(255, 30, 30)";
        mCtx.fillRect(x + 2, y + 2, sw, cellSize - 4);

        mCtx.fillStyle = "rgb(30, 255, 30)";
        mCtx.fillRect(x + sw + 4, y + 2, sw, cellSize - 4);

        mCtx.fillStyle = "rgba(40, 90, 255, 0.12)";
        mCtx.fillRect(x + sw * 2 + 6, y + 2, sw, cellSize - 4);
      } else {
        const isRedCell = (r + c) % 2 === 0;

        mCtx.beginPath();
        const cx = x + cellSize * 0.35;
        const cy = y + cellSize * 0.5;
        const rad = isRedCell ? cellSize * 0.26 : cellSize * 0.3;
        mCtx.moveTo(cx, cy - rad);
        mCtx.lineTo(cx + rad, cy);
        mCtx.lineTo(cx, cy + rad);
        mCtx.lineTo(cx - rad, cy);
        mCtx.closePath();
        mCtx.fillStyle = isRedCell
          ? "rgb(255, 35, 35)"
          : "rgba(45, 110, 255, 0.15)";
        mCtx.fill();

        mCtx.fillStyle = "rgb(30, 255, 70)";
        mCtx.beginPath();
        mCtx.ellipse(
          x + cellSize * 0.78,
          y + cellSize * 0.28,
          cellSize * 0.13,
          cellSize * 0.18,
          0.3,
          0,
          Math.PI * 2
        );
        mCtx.fill();

        mCtx.beginPath();
        mCtx.ellipse(
          x + cellSize * 0.78,
          y + cellSize * 0.75,
          cellSize * 0.13,
          cellSize * 0.18,
          -0.3,
          0,
          Math.PI * 2
        );
        mCtx.fill();
      }
    }
  }
}

zoomSlider.addEventListener("input", drawMicroscope);
drawMicroscope();

function updateRGB() {
  const r = parseInt(rSlider.value, 10);
  const g = parseInt(gSlider.value, 10);
  const b = parseInt(bSlider.value, 10);

  document.getElementById("rVal").textContent = r;
  document.getElementById("gVal").textContent = g;
  document.getElementById("bVal").textContent = b;

  document.getElementById("c-red").style.opacity = r / 255;
  document.getElementById("c-green").style.opacity = g / 255;
  document.getElementById("c-blue").style.opacity = b / 255;

  const lResp = Math.min(100, Math.round((r / 255) * 85 + (g / 255) * 15));
  const mResp = Math.min(
    100,
    Math.round((g / 255) * 88 + (r / 255) * 8 + (b / 255) * 6)
  );
  const sResp = Math.min(100, Math.round((b / 255) * 95));

  document.getElementById("coneL").style.height = lResp + "%";
  document.getElementById("coneM").style.height = mResp + "%";
  document.getElementById("coneS").style.height = sResp + "%";

  document.getElementById("coneLText").textContent = lResp + "%";
  document.getElementById("coneMText").textContent = mResp + "%";
  document.getElementById("coneSText").textContent = sResp + "%";

  if (r > 210 && g > 210 && b < 50)
    document.getElementById("goal-yellow").classList.add("done");
  if (g > 210 && b > 210 && r < 50)
    document.getElementById("goal-cyan").classList.add("done");
  if (r > 210 && b > 210 && g < 50)
    document.getElementById("goal-magenta").classList.add("done");
  if (r > 220 && g > 220 && b > 220)
    document.getElementById("goal-white").classList.add("done");
}

function triggerScreenYellowTrick() {
  rSlider.value = 255;
  gSlider.value = 255;
  bSlider.value = 0;
  updateRGB();
}

[rSlider, gSlider, bSlider].forEach((el) =>
  el.addEventListener("input", updateRGB)
);
updateRGB();



function toggleFlashGuide() {
  showAlignLine = !showAlignLine;
  document.getElementById("revealFlashBtn").textContent = showAlignLine
    ? "Hide Alignment Line"
    : "Show True Alignment Line";
}

function animateFlashLag() {
  const w = flCanvas.width;
  const h = flCanvas.height;
  const centerX = w / 2;

  flCtx.fillStyle = "#050608";
  flCtx.fillRect(0, 0, w, h);

  barX += 10;
  if (barX > w + 40) barX = -40;

  const isAligned = Math.abs(barX - centerX) < 6;

  if (showAlignLine) {
    flCtx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    flCtx.setLineDash([4, 4]);
    flCtx.beginPath();
    flCtx.moveTo(centerX, 0);
    flCtx.lineTo(centerX, h);
    flCtx.stroke();
    flCtx.setLineDash([]);
  }

  flCtx.fillStyle = "#38bdf8";
  flCtx.fillRect(barX - 6, 25, 12, 55);

  flCtx.beginPath();
  flCtx.arc(centerX, 120, isAligned ? 14 : 7, 0, Math.PI * 2);
  flCtx.fillStyle = isAligned ? "#ffffff" : "#334155";
  flCtx.fill();

  if (isAligned) {
    flCtx.fillStyle = "rgba(255, 255, 255, 0.25)";
    flCtx.beginPath();
    flCtx.arc(centerX, 120, 26, 0, Math.PI * 2);
    flCtx.fill();
  }

  requestAnimationFrame(animateFlashLag);
}
animateFlashLag();
