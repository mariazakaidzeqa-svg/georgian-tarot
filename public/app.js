const q = document.getElementById("q");
const go = document.getElementById("go");
const hint = document.getElementById("hint");
const spread = document.getElementById("spread");
const cardsEl = document.getElementById("cards");
const answer = document.getElementById("answer");
const readingEl = document.getElementById("reading");
const again = document.getElementById("again");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function renderCards(cards, positionsKa) {
  cardsEl.innerHTML = "";
  cards.forEach((c, i) => {
    const wrap = document.createElement("div");
    wrap.className = "card-wrap";
    const inner = document.createElement("div");
    inner.className = "card-inner";
    inner.innerHTML = `
      <div class="card-face card-back" aria-hidden="true"><span class="orb">✦</span></div>
      <div class="card-face card-front">
        <div class="pos">${positionsKa[i] || ""}</div>
        <div class="name">${escapeHtml(c.nameKa)}</div>
        <div class="rev">${c.reversed ? "გადაბრუნებული" : "ჩვეულებრივად"}</div>
      </div>
    `;
    wrap.appendChild(inner);
    cardsEl.appendChild(wrap);
  });

  return [...cardsEl.querySelectorAll(".card-inner")];
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function revealSequential(inners) {
  for (const el of inners) {
    await sleep(420);
    el.classList.add("revealed");
  }
}

async function run() {
  go.disabled = true;
  hint.hidden = true;
  answer.hidden = true;
  spread.hidden = false;
  readingEl.textContent = "";

  const question = q.value.trim();
  cardsEl.innerHTML = "";
  spread.querySelector(".spread-title").textContent = "ბარათები ირჩევა…";

  await sleep(500);

  let data;
  try {
    const res = await fetch("/api/reading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    data = await res.json();
    if (!res.ok && !(data.cards && data.reading)) {
      throw new Error(data.detail || data.error || "Request failed");
    }
  } catch (e) {
    spread.querySelector(".spread-title").textContent = "კავშირი ვერ შედგა";
    readingEl.textContent =
      "სერვერთან ვერ დავუკავშირდით. ლოკალურად გაუშვი: node server.mjs და გახსენი იგივე მისამართი, რაც ტერმინალში გამოჩნდა. ლაივზე — შეამოწმე, ჰოსტინგის სერვისი ჩართულია თუ არა.";
    answer.hidden = false;
    go.disabled = false;
    return;
  }

  spread.querySelector(".spread-title").textContent = "შენი სამეული";
  const inners = renderCards(data.cards, data.positionsKa);

  await revealSequential(inners);
  await sleep(300);

  readingEl.textContent = data.reading || "";
  answer.hidden = false;

  if (data.demo) {
    hint.hidden = false;
    hint.textContent =
      "საცდელი რეჟიმია: ჰოსტინგზე (ან .env-ში) დაამატე გარემოს ცვლადი OPENAI_API_KEY — მაშინ პასუხი შენს კითხვას მორგებული გახდება.";
  }

  go.disabled = false;
}

go.addEventListener("click", run);

again.addEventListener("click", () => {
  spread.hidden = true;
  answer.hidden = true;
  q.focus();
});
