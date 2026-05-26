import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env manually (no extra dependency)
function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    const key = t.slice(0, i).trim();
    let val = t.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      val = val.slice(1, -1);
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const PORT = Number(process.env.PORT) || 3456;
const OPENAI_KEY = process.env.OPENAI_API_KEY?.trim();

const majorPath = path.join(__dirname, "data", "major-arcana.json");
const majorArcana = JSON.parse(fs.readFileSync(majorPath, "utf8"));

/** სამი პოზიცია — მოკლე, მაგრამ გასაგები სახელები */
const POSITIONS_KA = ["რაც იყო", "რაც ახლაა", "რაც მოდის"];

function randomSpread() {
  const ids = new Set();
  while (ids.size < 3) ids.add(Math.floor(Math.random() * 22));
  const cards = [...ids].map((id) => {
    const meta = majorArcana.find((c) => c.id === id);
    const reversed = Math.random() < 0.35;
    return { id, nameEn: meta.en, nameKa: meta.ka, reversed };
  });
  return cards;
}

const DEMO_READINGS = [
  `ბარათები გირჩევენ: დრო არ იჩქარებს, მაგრამ შენი ნაბიჯები მაინც ითვლება. გადაწყვეტილებამდე ერთი ღრმა ამოსუნთქვა დაგჭირდება — მერე მოუსმინე იმას, რასაც გული გეუბნება. პატარა ცვლილებაც კი შეიძლება გზა გაგიხსნას, ნუ გაუშვებ ყურადღებას მისგან.`,
  `ეს სამეული მშვიდ სივრცესა და ნდობას გიხმობს. რაც ჯერ სრულად არ ჩანს, ნელ-ნელა გამოიკვეთება. იყავი გულწრფელი საკუთარ თავთან: მარტივი სიმართლე ხშირად ყველაზე ძლიერი საბუთია.`,
  `სამი ბარათი ერთად გიჩვენებს: ერთი კარი იხურება, მეორე იხსნება. ნუ ეძებ ყველაფრის სრულ კონტროლს — მიიღე ის რიტმი, რასაც ცხოვრება გთავაზობს. მხარდაჭერა უფრო ახლოსაა, ვიდრე ფიქრობ, თუ გარშემო ნაზად გაიხედავ.`,
  `განლაგება გირჩევს: არ გადაიტვირთო ყველაფრის ერთდროულად გადაჭრით. ერთი საქმე დაასრულე, მერე გადადი შემდეგზე. შენს შიგნით უკვე არის პასუხი — ბარათები მხოლოდ გახსენებენ.`,
];

function demoReading(question) {
  const pick = DEMO_READINGS[Math.floor(Math.random() * DEMO_READINGS.length)];
  const q = question?.trim()
    ? `\n\nშენ დაწერე: „${question.trim().slice(0, 200)}".`
    : "";
  return (
    `ეს საცდელი წაკითხვაა — სერვერზე ჯერ არ არის დამატებული ხელოვნური ინტელექტის გასაღები (API Key), ამიტომ პასუხი მოკლე და ზოგადია.${q}\n\n${pick}\n\n` +
    `როცა ჰოსტინგზე დაამატებ გარემოს ცვლადს OPENAI_API_KEY, წაკითხვა შენს კითხვასა და ამოღებულ ბარათებს მორგებული გახდება.`
  );
}

async function openaiReading(question, cards) {
  const lines = cards.map((c, i) => {
    const pos = POSITIONS_KA[i];
    const dir = c.reversed ? "გადაბრუნებული" : "ჩვეულებრივად";
    return `${pos}: ${c.nameKa} (${c.nameEn}, ${dir})`;
  });

  const system = [
    "You write as a careful tarot reader for Georgian speakers.",
    "Output ONLY in literary but SIMPLE modern Georgian: short sentences, clear wording, natural rhythm; avoid English, Latin, hashtags, markdown, and bullet lists.",
    "Interpret ONLY the given three positions (რაც იყო / რაც ახლაა / რაც მოდის). Mention each card by its Georgian name at least once; note reversed vs upright in plain Georgian.",
    "Structure: (1) one warm opening line naming all three Georgian card titles; (2) 2–3 short paragraphs tying the cards to the user's question; (3) one closing line as gentle encouragement — not a command.",
    "Do not diagnose illness, do not give legal/financial instructions, do not claim certainty about the future; frame as reflection and symbolism.",
    "If the user's question is not in Georgian, still answer fully in Georgian.",
  ].join(" ");

  const user = `კითხვა: ${question || "(კითხვა არ დაწერილა)"}\n\nბარათები:\n${lines.join("\n")}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.85,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI ${res.status}: ${errText.slice(0, 400)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty model response");
  return text;
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function mime(p) {
  if (p.endsWith(".html")) return "text/html; charset=utf-8";
  if (p.endsWith(".css")) return "text/css; charset=utf-8";
  if (p.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (p.endsWith(".json")) return "application/json; charset=utf-8";
  if (p.endsWith(".svg")) return "image/svg+xml";
  if (p.endsWith(".ico")) return "image/x-icon";
  return "application/octet-stream";
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1`);

  if (req.method === "POST" && url.pathname === "/api/reading") {
    let payload = {};
    try {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      const raw = Buffer.concat(chunks).toString("utf8");
      payload = raw ? JSON.parse(raw) : {};
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON" });
    }

    const question = typeof payload.question === "string" ? payload.question : "";
    const cards = randomSpread();

    try {
      let reading;
      if (OPENAI_KEY) reading = await openaiReading(question, cards);
      else reading = demoReading(question);

      return sendJson(res, 200, {
        cards,
        positionsKa: POSITIONS_KA,
        reading,
        demo: !OPENAI_KEY,
      });
    } catch (e) {
      console.error(e);
      return sendJson(res, 502, {
        error: "Reading failed",
        detail: String(e.message || e),
        cards,
        positionsKa: POSITIONS_KA,
        reading: demoReading(question),
        demo: true,
      });
    }
  }

  let filePath = url.pathname === "/" ? "/index.html" : url.pathname;
  if (filePath.includes("..")) {
    res.writeHead(400);
    return res.end("Bad path");
  }

  const abs = path.join(__dirname, "public", path.normalize(filePath).replace(/^[/\\]+/, ""));
  if (!abs.startsWith(path.join(__dirname, "public"))) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(abs, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": mime(abs) });
    res.end(data);
  });
});

const HOST = process.env.HOST || "0.0.0.0";
const publicBase =
  process.env.RENDER_EXTERNAL_URL?.replace(/\/$/, "") ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "");

server.listen(PORT, HOST, () => {
  console.log(`ტაროს სარკე → პორტი ${PORT} (bind ${HOST})`);
  if (publicBase) console.log(`საჯარო მისამართი: ${publicBase}`);
  else console.log(`ლოკალურად: http://localhost:${PORT}`);
  if (!OPENAI_KEY) console.log("OPENAI_API_KEY არ არის — საცდელი ქართული წაკითხვები.");
});
