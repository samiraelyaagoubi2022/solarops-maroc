
# ☀️ SolarOps Maroc — Plateforme DataOps, MLOps & Web

[![CI Pipeline](https://github.com/samiraelyaagoubi2022/solarops-maroc/actions/workflows/ci.yml/badge.svg)](https://github.com/samiraelyaagoubi2022/solarops-maroc/actions/workflows/ci.yml)
![Python 3.11](https://img.shields.io/badge/Python-3.11-blue)
![dbt](https://img.shields.io/badge/dbt-1.12-orange)
![DuckDB](https://img.shields.io/badge/DuckDB-0.10-yellow)
![MLflow](https://img.shields.io/badge/MLflow-2.10-blueviolet)
![FastAPI](https://img.shields.io/badge/FastAPI-0.168-teal)
![Prometheus](https://img.shields.io/badge/Prometheus-enabled-orange)
![Grafana](https://img.shields.io/badge/Grafana-enabled-orange)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Docker](https://img.shields.io/badge/Docker-enabled-blue)

> **Projet personnel** — Prévision de production solaire par IA au Maroc.
> Pipeline complet : Open-Meteo → dbt/DuckDB → Random Forest + pvlib → MLflow → FastAPI → Prometheus/Grafana → Next.js 16.

---

## 1. Présentation

**SolarOps Maroc** prédit la production photovoltaïque des installations solaires au Maroc (foyers et entreprises) à partir de la météo réelle (Open-Meteo) et aide à optimiser l'autoconsommation.

### Fonctionnalités de l'application

- Prévision horaire sur 4 jours (kWh)
- Économies en MAD + durée d'amortissement
- Alertes intelligentes persistées (baisse de production, chaleur, pic solaire)
- Planificateur d'appareils sur les créneaux solaires
- Comparateur de villes & carte du potentiel solaire
- Suivi d'entretien (poussière / rendement)
- Historique prévu vs réel & rapports mensuels (CSV / TXT)

---

## 2. Architecture

```text
Open-Meteo API (Archive & Forecast)
       │
       ▼
[ Ingestion Python ] ──────> data/raw/*.parquet
       │
       ▼
[ dbt + DuckDB ] ──────────> Staging (31 tests qualité) ──> Features ML
       │
       ▼
[ pvlib + scikit-learn ] ──> Random Forest (38 villes, 2015-2024)
       │
       ▼
[ MLflow ] ────────────────> SolarOps_Predictor · @Champion
       │
       ▼
[ Evidently ] ─────────────> rapport_derive.html (drift 0 %)
       │
       ▼
[ FastAPI ] ───────────────> /health · /predict · /predict_batch · /metrics
       │
       ▼
[ Prometheus + Grafana ] ──> Dashboard "SolarOps - Monitoring API"
       │
       ▼
[ Next.js 16 Web App ] ────> Dashboard · Alertes · Planificateur · Économies · Carte · Comparateur
```

---

## 3. Résultats clés du modèle

| Métrique | Valeur |
|---|---|
| Villes d'exploration | 5 |
| Villes d'entraînement | **38** |
| Lignes Train (2015–2023) | 3 014 352 |
| Lignes Test (2024) | 967 608 |
| Features | 16 |
| Algorithme | Random Forest · 100 arbres · profondeur 10 |
| Baseline MAE (persistance J-1) | 23.98 kW |
| **Modèle MAE** | **13.12 kW** |
| **Modèle RMSE** | **31.87 kW** |
| **Skill Score** | **+45.28 %** |
| Data Drift (Evidently) | 0 % · Stable |

---

## 4. Stack technique

| Domaine | Technologies |
|---|---|
| **Data** | Python 3.11, DuckDB, dbt, Pandas, PyArrow, pvlib |
| **ML / MLOps** | scikit-learn, MLflow 2.10, Evidently, joblib |
| **API** | FastAPI, Uvicorn, prometheus-fastapi-instrumentator |
| **Monitoring** | Prometheus, Grafana |
| **Web** | Next.js 16 (App Router, Turbopack), TypeScript 5, Tailwind CSS, Prisma, SQLite, Recharts, Leaflet, lucide-react |
| **DevOps** | Docker, Docker Compose, GitHub Actions (CI) |

---

## 5. Arborescence du projet

```text
solarops-maroc/
├── config/
│   └── cities.csv                     # 38 villes (city, latitude, longitude)
├── data/
│   ├── raw/                           # Parquet brut (ignoré par Git)
│   └── fct_solar_features.parquet     # Features ML (ignoré par Git)
├── models/
│   └── model.pkl                      # Modèle entraîné (~15 Mo, versionné)
├── notebooks/
│   ├── 01_exploration.ipynb           # Exploration 5 villes + règles qualité
│   └── 02_modelisation.ipynb          # Entraînement 38 villes + MLflow
├── src/
│   └── solarops/
│       ├── ingest.py                  # Ingestion Open-Meteo
│       ├── api.py                     # FastAPI (/predict, /metrics)
│       └── dashboard.py               # Streamlit (démo)
├── solarops_dbt/                      # Projet dbt (staging, 31 tests)
├── frontend/                          # Application Next.js 16
│   ├── app/                           # 37 routes (pages + API)
│   ├── components/                    # DashboardUI, CitySearch, Toast
│   ├── lib/                           # auth, session, jwt, forecast, solar, constants
│   ├── prisma/                        # schema.prisma + seed.ts
│   └── public/                        # model_metrics.json, rapport_derive.html
├── .github/workflows/ci.yml           # CI GitHub Actions (4 jobs)
├── docker-compose.yml                 # pipeline, dbt, prometheus, grafana
├── prometheus.yml                     # Scrape target : pipeline:8000
├── requirements.txt
├── .gitignore
└── README.md
```

---

## 6. Installation & Lancement

### 6.1 Prérequis

- Docker Desktop
- Node.js ≥ 20
- Python 3.11 (dans le conteneur)

### 6.2 Cloner le dépôt

```bash
git clone https://github.com/samiraelyaagoubi2022/solarops-maroc.git
cd solarops-maroc
```

### 6.3 Partie Data / MLOps / Monitoring (Docker)

```bash
docker compose up -d --build
```

| Service | Port | URL |
|---|---|---|
| **pipeline** (FastAPI + Streamlit + Jupyter + MLflow) | 8000 / 8501 / 8888 / 5000 | http://localhost:8000 · http://localhost:8501 · http://localhost:8888 · http://localhost:5000 |
| **prometheus** | 9090 | http://localhost:9090 |
| **grafana** | 3000 | http://localhost:3000 (`admin` / `admin`) |
| **dbt** | — | `docker compose exec dbt bash -c "cd /app/solarops_dbt && dbt run && dbt test"` |

### 6.4 Ingestion + transformations dbt (si tu repars de zéro)

```bash
docker compose exec pipeline python src/solarops/ingest.py
docker compose exec dbt bash -c "cd /app/solarops_dbt && dbt run && dbt test"
```

### 6.5 Entraînement du modèle

Ouvrir Jupyter Lab :

```bash
docker compose exec -d pipeline jupyter lab --ip=0.0.0.0 --port=8888 --no-browser --allow-root
docker compose exec pipeline jupyter server list
```

Puis exécuter **`notebooks/02_modelisation.ipynb`** (Run All).

Le notebook :

1. charge le Parquet `/app/data/fct_solar_features.parquet` (~3,98 M lignes)
2. calcule `solar_zenith` + `clear_sky_proxy` via `pvlib` pour les **38 villes** (lit `/app/config/cities.csv`)
3. découpe **Train 2015–2023 / Test 2024**
4. entraîne un Random Forest (100 arbres, profondeur 10)
5. logue paramètres, métriques et modèle dans **MLflow** (`SolarOps_Prevision` → `RandomForest_pvlib_v1`)
6. enregistre le modèle dans le Registry (`SolarOps_Predictor` · alias **`Champion`**)
7. sauvegarde `/app/models/model.pkl` pour FastAPI

### 6.6 Lancer MLflow UI

```bash
docker compose exec -d pipeline mlflow server \
  --backend-store-uri sqlite:////app/mlflow.db \
  --host 0.0.0.0 --port 5000
```

Ouvrir `http://localhost:5000` :

- **Experiments** → `SolarOps_Prevision` → run `RandomForest_pvlib_v1`
- **Models** → `SolarOps_Predictor` version 1, alias **`Champion`**

### 6.7 Lancer la partie Web (Next.js 16)

```bash
cd frontend
npm install
npx prisma db push
npx tsx prisma/seed.ts        # crée le compte démo + données
npm run dev
```

Application : **http://localhost:3001**

### 6.8 Build de production

```bash
cd frontend
npm run build
npm start
```

---

## 7. Compte démo

Un compte prêt à l'emploi est créé par `prisma/seed.ts` :

```text
Email       : demo@solarops.ma
Mot de passe: Demo12345678
```

Données pré-injectées :

- **1 centrale** : Casablanca · 3 kWc · 1,20 MAD/kWh · 12 kWh/jour
- **4 appareils** : Chauffe-eau, Lave-linge, Pompe à eau, Climatiseur
- **3 entretiens** : dernier nettoyage il y a 3 jours (rendement 99 %)
- **14 jours** d'historique prévu/réel
- **4 alertes** historiques (dont 1 non lue)

---

## 8. Application Web (Next.js 16)

### 8.1 Pages

| Route | Description |
|---|---|
| `/` | Accueil public (Hero, Fonctionnalités, Modèle IA) |
| `/login` · `/register` | Authentification (JWT + cookies httpOnly) |
| `/dashboard` | Vue d'ensemble : prévision 4 jours, alertes, stats |
| `/dashboard/alertes` | Alertes persistées en base + préférences |
| `/dashboard/carte` | Carte du potentiel solaire (Leaflet) |
| `/dashboard/comparateur` | Comparaison de 2 villes |
| `/dashboard/economies` | Économies, amortissement, simulateur |
| `/dashboard/historique` | Prévu vs Réel |
| `/dashboard/entretien` | Suivi de nettoyage (journal + rendement) |
| `/dashboard/planificateur` | Planificateur d'appareils (créneaux solaires) |
| `/dashboard/rapports` | Export CSV / TXT du bilan mensuel |
| `/dashboard/modele` | Métriques IA, pipeline MLOps, dérive |
| `/dashboard/configuration` | Configuration de la centrale (ville, kWc, prix) |
| `/dashboard/compte` | Mon compte (nom, mot de passe) |
| `/dashboard/aide` | Centre d'aide, FAQ |


### 8.2 Base de données (Prisma + SQLite)

Modèles :

- `User` (id, name, email, password)
- `Plant` (userId, name, type, city, latitude, longitude, capacityKwc, priceKwh, dailyConsumptionKwh, installCost, **remindersEnabled**)
- `Forecast` (plantId, day, predictedPerKwc, actualPerKwc)
- `Alert` (userId, plantId, day, level, title, message, readAt)
- `Appliance` (userId, name, power, duration, enabled)
- `MaintenanceLog` (userId, date, action, note)

### 8.3 API Routes (Next.js)

| Route | Méthode | Rôle |
|---|---|---|
| `/api/register` | POST | Inscription |
| `/api/login` | POST | Connexion |
| `/api/logout` | POST | Déconnexion |
| `/api/me` | GET | Utilisateur + centrale |
| `/api/plant` | PUT | Mise à jour centrale |
| `/api/account` | PUT | Mise à jour nom/mot de passe |
| `/api/forecast` | GET | Prévision 4 jours (Open-Meteo + persistance alertes) |
| `/api/alerts` | GET / PUT | Liste / marquer lues |
| `/api/appliances` | GET / POST / PUT / DELETE | CRUD appareils |
| `/api/maintenance` | GET / POST / PUT / DELETE | CRUD entretien |
| `/api/history` | GET | Historique prévu vs réel |
| `/api/reports` | GET | Bilan mensuel |
| `/api/compare` | GET | Comparaison de 2 villes |
| `/api/geocode` | GET | Recherche de ville (Open-Meteo) |
| `/api/geocode-reverse` | GET | Reverse géocodage GPS (Nominatim) |
| `/api/preferences` | GET / PUT | Préférences utilisateur (rappels) |
| `/api/model-info` | GET | Métriques du modèle (JSON statique) |
| `/api/economies-monthly` | GET | Projection mensuelle |

---

## 9. Partie Data & MLOps

### 9.1 Exploration (notebook 01)

- 5 villes représentatives : Al Hoceima, Dakhla, Laayoune, Ouarzazate, Tanger
- 438 360 lignes, 10 ans, horaire
- Analyse : complétude, doublons, plages physiques, rayonnement nocturne, profils 24 h, corrélations, comparaison villes
- **Règles de qualité** déduites → traduites en **31 tests dbt**

### 9.2 Transformations dbt

- Staging : nettoyage, typage, normalisation des noms de villes
- `fct_solar_features` : features ML prêtes à l'emploi
- Tests : pas de doublons `(city, time)`, continuité horaire (24/jour), plages physiques, rayonnement nul la nuit

### 9.3 Feature engineering

| Feature | Description |
|---|---|
| `hour_sin`, `hour_cos` | Encodage cyclique de l'heure |
| `month_sin`, `month_cos` | Encodage cyclique du mois |
| `radiation_lag_24h` | Rayonnement J-1 |
| `solar_zenith` | Angle zénithal (pvlib) |
| `clear_sky_proxy` | `cos(zenith)` borné à 0 la nuit |
| `temperature_2m`, `relative_humidity_2m`, `surface_pressure` | Météo |
| `cloud_cover`, `cloud_cover_low/mid/high` | Couverture nuageuse |
| `wind_speed_10m`, `wind_direction_10m` | Vent |

### 9.4 Modèle final

- **Algorithme** : `RandomForestRegressor`
- **Hyperparamètres** : `n_estimators=100`, `max_depth=10`, `random_state=42`
- **Train** : 2015–2023 (3 014 352 lignes)
- **Test** : 2024 (967 608 lignes)
- **Baseline** : persistance J-1 × 0.85 → MAE 23.98 kW
- **Modèle** : MAE **13.12 kW** · RMSE **31.87 kW** · Skill Score **+45.28 %**
- **Data Drift** (Evidently) : 0 %

### 9.5 MLOps

- **MLflow** : expérience `SolarOps_Prevision`, run `RandomForest_pvlib_v1`
- **Model Registry** : `SolarOps_Predictor` v1, alias **`Champion`**
- **Artefacts** : `/app/mlruns/.../random_forest_model/`
- **Modèle physique** : `/app/models/model.pkl` (~15 Mo)
- **Evidently** : rapport HTML (`frontend/public/rapport_derive.html`)

---

## 10. API FastAPI

Routes exposées :

| Route | Méthode | Description |
|---|---|---|
| `/health` | GET | Healthcheck |
| `/predict` | POST | Prédiction unitaire (16 features) |
| `/predict_batch` | POST | Prédiction batch avec intervalle `low`/`high` (quantiles 10/90 des arbres) |
| `/metrics` | GET | Métriques Prometheus |

Instrumentation Prometheus :

```python
Instrumentator().instrument(app).expose(app, endpoint="/metrics")
```

---

## 11. Monitoring

### 11.1 Prometheus

- Fichier `prometheus.yml` : cible `pipeline:8000` (jamais d'IP en dur)
- URL : http://localhost:9090/targets → `solarops_api` **UP**

### 11.2 Grafana

- Datasource : `http://prometheus:9090`
- Dashboard : **SolarOps - Monitoring API**
- Panneaux :

| Panneau | Requête PromQL |
|---|---|
| Débit global (req/s) | `sum(rate(http_requests_total[1m]))` |
| Requêtes par endpoint | `sum by (handler) (rate(http_requests_total[1m]))` |
| Latence P50 / P95 | `histogram_quantile(0.50 / 0.95, sum by (le, handler) (rate(http_request_duration_seconds_bucket[1m])))` |
| Mémoire résidente | `process_resident_memory_bytes / 1024 / 1024` |
| CPU | `rate(process_cpu_seconds_total[1m])` |

Valeurs observées sur la démo : **0.156 req/s**, P95 95 ms, RAM ~238 Mo, CPU ~0.27 %.

### 11.3 Evidently

- Rapport HTML : `frontend/public/rapport_derive.html`
- Consultable dans l'app (`/dashboard/modele` → bouton *Ouvrir le rapport Evidently*)
- Data Drift : **0 %** · Stable

---

## 12. CI/CD (GitHub Actions)

Fichier : `.github/workflows/ci.yml`  
Déclenché sur `push` (`main`, `feature/*`) et `pull_request` (`main`).

4 jobs à chaque push :

1. 🐍 **Python** — `py_compile src/solarops/api.py` + chargement de `models/model.pkl`
2. 📊 **dbt** — `dbt deps` + `dbt parse` (validation du projet)
3. ⚛️ **Next.js** — `npm ci` + `prisma generate` + `npm run build`
4. 🐳 **Docker** — build de l'image `Dockerfile.dev`

Statut : badge CI vert affiché en haut de ce README.

---

## 13. Perspectives

- Migration SQLite → **PostgreSQL** (pour déploiement Vercel)
- Support **multi-centrales** par utilisateur
- Notifications push / email (rappels quotidiens)
- Exposer FastAPI directement au front Next.js (remplacer `lib/forecast.ts`)
- Réentraînement automatique déclenché par Evidently
- Ajout de la ville `Assa` dans `config/cities.csv` (couverture 100 %)

---

## 14. Auteur

**Samira Elyaagoubi**  
Projet personnel — SolarOps Maroc  
GitHub : [@samiraelyaagoubi2022](https://github.com/samiraelyaagoubi2022)

