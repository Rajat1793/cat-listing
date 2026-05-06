const API_URL = "https://api.freeapi.app/api/v1/public/cats/cat/random";

const TRAITS = [
  { key: "adaptability",    label: "Adaptability" },
  { key: "affection_level", label: "Affection"    },
  { key: "intelligence",    label: "Intelligence" },
  { key: "energy_level",    label: "Energy"       },
  { key: "child_friendly",  label: "Kid Friendly" },
];

const TRAIT_COLORS = [
  "bg-papaya-500",
  "bg-papaya-400",
  "bg-papaya-600",
  "bg-amber-400",
  "bg-orange-400",
];

/* ── UI helpers ───────────────────────────────────────────── */
function setLoading(on) {
  const btn  = document.getElementById("fetch-btn");
  const icon = document.getElementById("btn-icon");
  const text = document.getElementById("btn-text");
  btn.disabled = on;
  icon.classList.toggle("animate-spin", on);
  text.textContent = on ? "Fetching…" : "New Random Cat";
}

function imageLoaded() {
  document.getElementById("cat-image").classList.remove("loading");
  document.getElementById("skeleton").classList.add("hidden");
}

function imageError() {
  document.getElementById("skeleton").classList.add("hidden");
  document.getElementById("cat-image").src =
    "https://placehold.co/400x320/ffe8d6/ff6f20?text=No+Image";
  imageLoaded();
}

function buildTraitBar(label, value, colorClass) {
  const pct = Math.round((value / 5) * 100);
  return `
    <div>
      <div class="flex justify-between mb-1">
        <span class="text-xs font-medium text-stone-500">${label}</span>
        <span class="text-xs font-semibold text-papaya-500">${value}/5</span>
      </div>
      <div class="h-1.5 bg-papaya-100 rounded-full overflow-hidden">
        <div class="trait-bar h-full ${colorClass} rounded-full" style="width:0%"
             data-target="${pct}"></div>
      </div>
    </div>`;
}

function animateBars() {
  document.querySelectorAll(".trait-bar[data-target]").forEach((bar) => {
    requestAnimationFrame(() => {
      bar.style.width = bar.dataset.target + "%";
    });
  });
}

/* ── Render ───────────────────────────────────────────────── */
function renderCat(cat) {
  document.getElementById("cat-image").src = cat.image || "";

  document.getElementById("cat-name").textContent   = cat.name || "Unknown Breed";
  document.getElementById("cat-origin").textContent = cat.origin ? `📍 ${cat.origin}` : "";

  document.getElementById("cat-life").innerHTML =
    `⏳&nbsp; ${cat.life_span ? cat.life_span + " yrs" : "–"}`;

  document.getElementById("cat-desc").textContent =
    cat.description || "No description available.";

  document.getElementById("cat-weight").textContent = cat.weight?.metric
    ? `Weight: ${cat.weight.metric} kg`
    : "Weight: –";

  // Temperament tags
  const tagWrap = document.getElementById("temperament-wrap");
  tagWrap.innerHTML = "";
  if (cat.temperament) {
    cat.temperament.split(",").map((t) => t.trim()).forEach((tag) => {
      const span = document.createElement("span");
      span.className =
        "text-xs bg-papaya-50 text-papaya-600 border border-papaya-200 px-2.5 py-0.5 rounded-full font-medium";
      span.textContent = tag;
      tagWrap.appendChild(span);
    });
  }

  // Trait bars
  const section = document.getElementById("traits-section");
  section.innerHTML = TRAITS.map((t, i) =>
    buildTraitBar(t.label, cat[t.key] ?? 0, TRAIT_COLORS[i])
  ).join("");
  requestAnimationFrame(animateBars);

  // External links
  const linksEl = document.getElementById("cat-links");
  linksEl.innerHTML = "";
  [
    { url: cat.wikipedia_url,    label: "Wiki"      },
    { url: cat.vcahospitals_url, label: "VCA"       },
    { url: cat.vetstreet_url,    label: "VetStreet" },
  ]
    .filter((l) => l.url)
    .forEach((l) => {
      const a = document.createElement("a");
      a.href   = l.url;
      a.target = "_blank";
      a.rel    = "noopener noreferrer";
      a.className =
        "text-xs text-papaya-500 hover:text-papaya-700 font-medium underline underline-offset-2 transition-colors";
      a.textContent = l.label;
      linksEl.appendChild(a);
    });
}

/* ── API fetch ────────────────────────────────────────────── */
async function fetchCat() {
  setLoading(true);
  document.getElementById("error-banner").classList.add("hidden");
  document.getElementById("cat-image").classList.add("loading");
  document.getElementById("skeleton").classList.remove("hidden");

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    renderCat(json.data);
  } catch (err) {
    console.error("Failed to fetch cat:", err);
    document.getElementById("error-banner").classList.remove("hidden");
    imageError();
  } finally {
    setLoading(false);
  }
}

/* ── Init ─────────────────────────────────────────────────── */
document.getElementById("fetch-btn").addEventListener("click", fetchCat);
fetchCat();
