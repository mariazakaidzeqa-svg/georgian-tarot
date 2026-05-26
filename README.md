# ტაროს სარკე

ერთგვერდიანი საიტი: წერ კითხვას, სერვერი აგენერირებს **სამბარათიან** განლაგებას (დიდი არკანი) და პასუხს **ქართულად** — მარტივი, ნაზი ფორმულირებით.

---

## ლოკალურად გაშვება

**Windows:** ორჯერ დააკლიკე **`RUN.bat`** — თავად გახსნის ბრაუზერს და გაუშვებს სერვერს.

ან ტერმინალიდან:

```bash
cd georgian-tarot
node server.mjs
```

ბრაუზერში გახსენი **http://localhost:3456** (პორტი შეგიძლია შეცვალო `PORT`-ით `.env`-ში).

---

## ხელოვნური ინტელექტი (სურვილისამებრ)

1. დააკოპირე `.env.example` → `.env`
2. ჩაწერე `OPENAI_API_KEY=sk-...` ([OpenAI API Keys](https://platform.openai.com/api-keys))
3. გადატვირთე სერვერი

გასაღების გარეშე საიტი მაინც მუშაობს — მოკლე **საცდელი** ტექსტები ქართულად გამოჩნდება.

---

## ლაივზე გაშვება (კლაუდი)

სერვერი Node-ზეა (`server.mjs`), ამიტომ საჭიროა **Web Service** (სტატიკური ჰოსტინგი მარტო არ ეყოფა — სჭირდება `/api/reading`).

### ვარიანტი A — Render + Docker (რეკომენდებული)

1. ატვირთე პროექტი **GitHub**-ზე (სასურველია `georgian-tarot` იყოს რეპოს ფესვი, ანუ `server.mjs` რეპოს ძირში).
2. [Render](https://render.com) → **New** → **Blueprint** → აირჩიე `render.yaml` (ან **Web Service** → **Docker**, Dockerfile root-ში).
3. **Environment** → დაამატე `OPENAI_API_KEY` (სურვილისამებრ; არა — საცდელი რეჟიმი იმუშავებს).
4. **Deploy** — დასრულების შემდეგ გახსენი Render-ის მიერ მოცემული `https://...onrender.com` მისამართი.

> თუ რეპოში პროექტი ქვეფოლდერშია (მაგ. `georgian-tarot/`), Render-ში მიუთითე **Root Directory**: `georgian-tarot` და **Dockerfile Path** იგივე ფოლდერი.

### ვარიანტი B — Railway

1. [Railway](https://railway.app) → New Project → Deploy from GitHub.
2. **Variables** → `OPENAI_API_KEY` (სურვილისამებრ).
3. Start command უკვე არის `npm start` (`package.json` → `node server.mjs`). **Root** დააყენე იმ ფოლდერზე, სადაც პროექტია.

### ვარიანტი C — Docker ნებისმიერ ჰოსტზე

```bash
docker build -t tarot-sarkhe .
docker run -p 3456:3456 -e OPENAI_API_KEY="sk-..." tarot-sarkhe
```

პორტი კონტეინერში: `3456` (`PORT` შეცვლადია).

### რას აკეთებს `HOST=0.0.0.0`

კლაუდზე სერვერი უნდა მოუსმინოს ყველა ინტერფეისს — ეს უკვე ნაგულისხმევია Docker-ში. ლოკალურად შეგიძლია არაფერი შეცვალო.

ლოგში, თუ ჰოსტი იძლევა, ჩანს **საჯარო URL** (`RENDER_EXTERNAL_URL` ან `RAILWAY_PUBLIC_DOMAIN`).

---

## უსაფრთხოება

- `OPENAI_API_KEY` **არასოდეს** ჩაწერო `public/` ფაილებში — მხოლოდ ჰოსტინგის გარემოს ცვლადებში ან `.env`-ში სერვერზე.

---

## English (short)

- **Local:** `node server.mjs` → http://localhost:3456  
- **Live:** deploy as a **Docker** web service (see `Dockerfile`, `render.yaml`) or any Node host; set `OPENAI_API_KEY` in the dashboard.  
- Entertainment only — not professional advice.
