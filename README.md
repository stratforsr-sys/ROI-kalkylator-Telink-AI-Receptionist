# Telink ROI-kalkylator

Beräkna värdet av Telinks AI-receptionist + växellösning. En fullstack ROI-kalkylator byggd med Next.js 14, TypeScript, React och Tailwind CSS.

## 🚀 Kom igång

### Installation

```bash
pnpm install
```

### Utveckling

```bash
pnpm dev
```

Öppna [http://localhost:3000](http://localhost:3000) i din webbläsare.

### Tester

```bash
# Unit & property tests
pnpm test

# Med coverage
pnpm test:coverage

# Watch mode
pnpm test:watch

# E2E tests (kräver att dev-servern körs)
pnpm test:e2e

# E2E med UI
pnpm test:e2e:ui

# Alla tester
pnpm test:all
```

### Bygga för produktion

```bash
pnpm build
pnpm start
```

## 📐 Arkitektur

```
├── /app                  # Next.js App Router
│   ├── /api             # API routes (PDF generation)
│   │   └── /generate-pdf
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Huvudkalkylator
│   └── globals.css      # Global CSS + design tokens
├── /components          # React komponenter
│   └── /ui             # UI-komponenter
│       ├── DropletCard.tsx
│       ├── NumberField.tsx
│       ├── ScenarioToggles.tsx
│       ├── KPITriplet.tsx
│       ├── ErrorSummary.tsx
│       └── ExportBar.tsx
├── /lib                 # Hjälpfunktioner & business logic
│   ├── calculations.ts  # ROI-formler
│   ├── validation.ts    # Zod schemas
│   ├── formatting.ts    # Svenska nummer-formatering
│   └── utils.ts         # Utilities
├── /e2e                 # Playwright E2E tests
└── /lib/__tests__       # Unit & property tests
```

## 🧮 Beräkningslogik

### Inputs (13 parametrar)

1. **Samtalsvolym**
   - Antal samtal per dag
   - Andel missade samtal (%)
   - Värde per samtal (SEK)

2. **Personal & Administration**
   - Timkostnad personal (SEK/h)
   - Admintimmar per dag

3. **Kapacitetsvinster**
   - Extra jobb per vecka med automatisering
   - Intäkt per extra jobb (SEK)

4. **Lösningskostnad**
   - Månadskostnad AI-lösning (SEK/mån)
     - 5 000 kr för AI
     - 6 000 kr för AI + växel (36 mån bindning)

5. **Tidsparametrar**
   - Arbetsdagar per år (200-280, default: 260)
   - Veckor per år (50-53, default: 52)

6. **Effektivitetsantaganden**
   - Elimineringsgrad missade samtal (0-100%, default: 70%)
   - Reduktion av admintid (0-100%, default: 50%)
   - Multiplikator extra jobb (0-2.0, default: 1.0)

### Beräkningar

#### Status Quo (Cost of Inaction)
```
Tappad intäkt = Missade samtal × Värde per samtal × Arbetsdagar
Adminkostnad = Admintimmar × Timkostnad × Arbetsdagar
Total kostnad = Tappad intäkt + Adminkostnad
```

#### Med AI-lösning
```
Återvunnen intäkt = Tappad intäkt × Elimineringsgrad
Minskad adminkostnad = Adminkostnad × Reduktionsgrad
Extra kapacitetsintäkt = Extra jobb × Intäkt per jobb × Veckor × Multiplikator
Total vinst = Återvunnen intäkt + Minskad adminkostnad + Extra kapacitetsintäkt
```

#### ROI & Payback
```
Netto = Total vinst - Lösningskostnad (årlig)
ROI % = (Netto / Lösningskostnad) × 100
Payback månader = (Lösningskostnad / Total vinst) × 12
```

#### Break-even
Binärsökning för att hitta minsta antal samtal per dag som krävs för att nå break-even.

## 🎨 Design

Baserat på Telinks varumärke med glassmorfism-effekter:

- **Bakgrund**: Grön-turkos → Blå-turkos gradient (#2aa7a1 → #2a9daf)
- **Glassmorfism**: Translucent kort med backdrop-blur
- **Droplet-former**: Organiska former för visuell mjukhet
- **WCAG AA**: Tillgänglig kontrast på alla texter

### Färger

```css
--brand-primary: #2aa7a1;
--brand-secondary: #2a9daf;
--success: #22c55e;
--warning: #f59e0b;
--error: #ef4444;
--info: #3b82f6;
```

## 📱 Responsivitet

- **Mobile** (<640px): 1 kolumn, alla sektioner stackade
- **Tablet** (640-1024px): 1 kolumn, bättre spacing
- **Desktop** (>1024px): 2 kolumner (formulär vänster, resultat höger sticky)

## ♿ Tillgänglighet

- ✅ WCAG 2.1 AA-compliant
- ✅ ARIA-etiketter på alla interaktiva element
- ✅ Tangentbordsnavigering
- ✅ Error summary för snabb felnavigation
- ✅ Semantisk HTML
- ✅ Focus-indikatorer

## 🧪 Testtäckning

### Unit Tests
- ✅ Core calculations: 7 tests
- ✅ Exempel 1 validering (27% missade samtal)
- ✅ ROI, payback, break-even
- ✅ Edge cases (zero inputs, negativa ROI)

### Property-Based Tests
- ✅ 1000+ test runs med fast-check
- ✅ Monotonisitet (fler samtal → högre kostnad)
- ✅ Bounds-kontroll (0-100% för procent)
- ✅ Ingen NaN-värden garanterat

### E2E Tests (Playwright)
- ✅ Grundläggande navigation
- ✅ Formulärvalidering
- ✅ Scenario-byte
- ✅ PDF-generering
- ✅ Dela länk
- ✅ LocalStorage-persistens
- ✅ Reset-funktionalitet

## 📄 Export

### Dela länk
Sparar alla inputs i URL query params för enkel delning.

### PDF-generering
API-route genererar PDF server-side med jsPDF som innehåller:
- Status quo breakdown
- AI-lösning breakdown
- ROI, netto, payback-tid

## 🔧 Teknisk stack

- **Framework**: Next.js 14 (App Router)
- **Språk**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Form**: React Hook Form + Zod
- **PDF**: jsPDF
- **Tester**: Vitest + fast-check + Playwright
- **Package Manager**: pnpm

## 🏗️ Deployment

### Vercel (rekommenderas)

```bash
# Automatisk deployment
vercel
```

### Docker

```bash
# Bygg image
docker build -t telink-roi-calculator .

# Kör container
docker run -p 3000:3000 telink-roi-calculator
```

### Annan miljö

```bash
# Bygg
pnpm build

# Starta
pnpm start
```

## 📊 Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui",
  "test:all": "pnpm typecheck && pnpm lint && pnpm test && pnpm test:e2e"
}
```

## 🎯 Framtida förbättringar

- [ ] E2E tests för alla user journeys
- [ ] PDF med Puppeteer för pixel-perfect styling
- [ ] Internationalisering (i18n)
- [ ] Historik av sparade beräkningar
- [ ] Jämför flera scenarios sida vid sida
- [ ] Export till Excel
- [ ] Dark mode
- [ ] Analytics & tracking

## 📞 Support

För support eller feedback, kontakta Telink.

## 📝 Licens

Proprietary - Telink AB © 2025
