# Human–Wildlife Conflict Risk Predictor + Granite Advisor

A full-stack web app that assesses human-wildlife conflict risk (elephants,
leopards, sloth bears, wild boars, monkeys) by species, season, and situation
— and answers free-text questions grounded in a curated wildlife-behavior
knowledge base. Built using **FastAPI**, **React**, and **IBM watsonx
Orchestrate / Granite**.

![status](https://img.shields.io/badge/status-active-brightgreen)
![python](https://img.shields.io/badge/python-3.10+-blue)
![node](https://img.shields.io/badge/node-18+-green)

## Project info

| | |
|---|---|
| **Project** | Human-Wildlife Conflict Risk Predictor + Granite Advisor |
| **Program** | IBM SkillsBuild AI Internship |
| **Author** | Durga Prassad |
| **Coded by** | Durga Prassad (human-written, no AI-generated code) |
| **Institution** | VIT Vellore — B.Tech Computer Science & Business Systems |

---

## Problem statement

Human-wildlife conflict causes crop damage, livestock loss, and injuries in
regions bordering forest habitats. Forest officials and communities often
react only after an incident occurs, because there's no quick, structured way
to assess how risky a given situation actually is. This project provides an
explainable risk-assessment console plus an AI advisor that can answer
open-ended questions about species behavior and safe response steps.

## Features

- **Species-wise risk assessment** — select a species, season, and situation
  details (recent sighting, repeated incidents, preventive measures in
  place) and get a High / Medium / Low risk classification with a clear,
  human-readable justification.
- **Explainable rule engine** — the classification logic is transparent and
  auditable (see `backend/app/risk_engine.py`), not a black-box call, so
  every result can be traced back to the underlying knowledge base.
- **Knowledge-grounded Q&A** — ask free-text questions; answered from the
  local knowledge base by default, or from a deployed **IBM watsonx
  Orchestrate** Granite agent if configured.
- **Field-console UI** — a distinct visual identity (topographic contour
  motifs, radial risk gauge, forest-canopy palette) rather than a generic
  dashboard template.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI, Pydantic |
| Frontend | React 18, Vite (plain CSS, no framework) |
| AI / Advisory | IBM watsonx Orchestrate + Granite foundation model (optional integration) |
| Knowledge base | Structured species behavior data, mirrored from the same content used to ground the watsonx Orchestrate agent |

## Architecture

```
┌─────────────┐      REST (JSON)      ┌──────────────┐      optional      ┌─────────────────────┐
│   React UI  │ ───────────────────▶  │   FastAPI    │ ─────────────────▶ │ IBM watsonx          │
│  (Vite)     │ ◀───────────────────  │   backend    │ ◀───────────────── │ Orchestrate (Granite)│
└─────────────┘                       └──────┬───────┘      fallback      └─────────────────────┘
                                              │
                                              ▼
                                    Structured knowledge base
                                    (species behavior, seasonal
                                     risk, mitigation guidance)
```

The app runs fully offline out of the box (rule-based engine + local
keyword-matched Q&A). Setting `WATSONX_ORCHESTRATE_URL` and
`WATSONX_ORCHESTRATE_API_KEY` upgrades `/api/ask` to use your deployed
Granite agent instead.

## Project structure

```
wildlife-conflict-advisor/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI routes
│   │   ├── models.py            # Pydantic request/response schemas
│   │   ├── risk_engine.py       # Rule-based risk classification logic
│   │   ├── granite_client.py    # Optional watsonx Orchestrate integration
│   │   └── data/
│   │       └── knowledge_base.py # Structured species/season/mitigation data
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── ContourBackground.jsx
│   │   │   ├── SpeciesGrid.jsx
│   │   │   ├── SpeciesIcon.jsx
│   │   │   ├── RiskForm.jsx
│   │   │   ├── RiskGauge.jsx
│   │   │   ├── RiskResult.jsx
│   │   │   └── AskPanel.jsx
│   │   └── styles/global.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── Wildlife_Conflict_Knowledge_Base.pdf   # Source document for the watsonx Orchestrate agent
└── README.md
```

## Getting started

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # optional — only needed for watsonx Orchestrate integration
uvicorn app.main:app --reload --port 8000
```

Backend runs at `http://localhost:8000`. Interactive API docs at
`http://localhost:8000/docs`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` requests to the
backend automatically (see `vite.config.js`).

### 3. Connect IBM watsonx Orchestrate

The app runs fully offline by default. To route `/api/ask` through the real
deployed Granite agent instead, follow the implementation guide in `docs/`
to create the **Wildlife Conflict Risk Advisor** agent (using
`docs/Wildlife_Conflict_Knowledge_Base.pdf` as its knowledge source), then:

1. **Get your API key**
   IBM Cloud console → your watsonx Orchestrate resource → **Manage** tab →
   **Service credentials** (this is the same panel shown right after you
   click **Launch watsonx Orchestrate**) → click **Show credentials** →
   copy the `apikey` value.

2. **Get your agent's endpoint URL**
   Open your agent in watsonx Orchestrate → click **Deploy** (top right) →
   select the API/integration option → copy the invocation endpoint shown.

3. **Add both to `backend/.env`**
   ```
   WATSONX_ORCHESTRATE_URL=https://your-agent-endpoint
   WATSONX_ORCHESTRATE_API_KEY=your-api-key
   ```

4. **Restart the backend.** The API key is automatically exchanged for a
   short-lived IAM access token (see `granite_client.py`) before each call —
   IBM Cloud requires this token exchange rather than sending the API key
   directly. `/api/ask` will now route through Granite, and the Q&A panel
   will show the "IBM watsonx / Granite" source tag instead of "Local
   knowledge base".

   Verify it worked:
   ```bash
   curl http://localhost:8000/api/health
   # {"status": "ok", "granite_configured": true}
   ```

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check + whether watsonx is configured |
| GET | `/api/species` | List all tracked species with triggers |
| POST | `/api/assess` | Run a risk assessment (species, season, indicators) |
| POST | `/api/ask` | Ask a free-text question |

Example request:

```bash
curl -X POST http://localhost:8000/api/assess \
  -H "Content-Type: application/json" \
  -d '{
    "species": "elephant",
    "season": "harvest",
    "recent_sighting": true,
    "repeated_incidents": false,
    "preventive_measures_in_place": false
  }'
```

## Scope & limitations

This is a rule-based, explainable classification system grounded in general
ecological patterns — not a trained statistical/ML model on region-specific
incident data, and not a substitute for official forest department guidance.
It's designed as an internship-scope demonstration of AI-assisted advisory
tooling, easily extensible with a real historical incident dataset and a
trained model (see "Future enhancements").

## Future enhancements

- Train a real ML model (e.g. via IBM AutoAI) on historical incident data for
  region-specific prediction rather than rule-based classification
- GIS map view with conflict hotspots
- Community incident reporting with photo upload
- SMS/WhatsApp early-warning integration
- Multi-language support for the advisory agent

## License

MIT — see [LICENSE](LICENSE)

---

> **Note:** This project was designed, developed, and coded entirely by **Durga Prassad** — all source code is human-written.
