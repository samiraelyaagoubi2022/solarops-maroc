**C'est parfait, tu es au bon endroit pour la touche finale !** 🎉

Dans cette fenêtre, tu vas simplement donner un nom propre à ton dashboard pour qu'il soit facile à retrouver (et impressionnant pour un recruteur).

1. **Title** : Remplace `New dashboard` par :
   ```text
   SolarOps - Monitoring API
   ```

2. **Description** : Tu peux laisser vide ou mettre une petite phrase professionnelle (ça fait toujours bien) :
   ```text
   Dashboard de monitoring temps réel de l'API de prévision solaire (requêtes et latence).
   ```

3. **Folder** : Laisse `Dashboards` par défaut.

4. Clique sur le bouton bleu **"Save"**.

*(Si une fenêtre pop-up te demande de confirmer ou de remplacer, clique sur "Yes" ou "Overwrite").*

---

### 🎉 C'est fait ! Ton monitoring d'infrastructure est terminé.

Prends une capture d'écran de ton dashboard avec la courbe/bâtons (`http_requests_total`), c'est **la** preuve visuelle que ton projet gère aussi bien la data que l'infrastructure.

Maintenant, il ne te reste plus que 3 actions pour clôturer le projet :
1. **Le README final** (je te donne le texte ci-dessous).
2. **La vidéo de démo** (2 minutes).
3. **Le Merge sur GitHub** (Pull Request).

---

### 📝 Le README final (Copie-colle ceci dans un fichier `README.md` à la racine de ton projet)

```markdown
# ☀️ SolarOps Maroc : Plateforme DataOps & MLOps

[![CI Pipeline](https://github.com/samiraelyaagoubi2022/solarops-maroc/actions/workflows/ci.yml/badge.svg)](https://github.com/samiraelyaagoubi2022/solarops-maroc/actions)
![Python 3.11](https://img.shields.io/badge/Python-3.11-blue)
![dbt](https://img.shields.io/badge/dbt-1.12-orange)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue)
![MLflow](https://img.shields.io/badge/MLflow-3.x-blueviolet)

## 1. Présentation
**SolarOps Maroc** est une plateforme de bout en bout (DataOps / MLOps) pour la prévision de production photovoltaïque sur 38 villes marocaines. Le projet couvre l'ensemble du cycle de vie de la donnée : de l'ingestion d'API météo jusqu'au déploiement d'une API de prédiction, en passant par la modélisation SQL, le Machine Learning et le monitoring.

### 🏗️ Architecture
```text
Open-Meteo API (Archive & Forecast)
       │
       ▼
[ Ingestion Python ] ──> Données brutes (Parquet)
       │
       ▼
[ dbt + DuckDB ] ──────> Staging (31 tests qualité) ──> Features ML
       │
       ▼
[ scikit-learn ] ──────> Entraînement + MLflow (Model Registry)
       │
       ▼
[ FastAPI ] ───────────> Déploiement du modèle (Champion / .pkl)
       │
       ▼
[ Streamlit ] ─────────> Dashboard GPS temps réel
       │
       ▼
[ Evidently ] ─────────> Monitoring de dérive (Data Drift)
       │
       ▼
[ Prometheus/Grafana ] ─> Monitoring d'infrastructure (Métriques API)
```

## 2. Résultats du Modèle
- **Modèle** : Random Forest Regressor (100 arbres, profondeur 10).
- **Données** : 3 014 352 lignes d'entraînement / 967 608 lignes de test (38 villes, 2015-2026).
- **Baseline (Persistance J-1)** : MAE de 23.98 kW.
- **Modèle SolarOps** : MAE de 17.43 kW.
- **Skill Score** : **+27.33%** (par rapport à la persistance).
- **Monitoring** : Data Drift à 0% (les données de 2024-2026 sont cohérentes avec l'entraînement).

## 3. Stack Technique
- **Data** : Python 3.11, DuckDB, dbt, Pandas, PyArrow
- **ML** : scikit-learn, MLflow, Evidently, pvlib
- **Application** : FastAPI, Streamlit, Altair
- **Monitoring** : Prometheus, Grafana
- **DevOps** : Docker, GitHub Actions (CI)

## 4. Installation & Lancement

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/samiraelyaagoubi2022/solarops-maroc.git
   cd solarops-maroc
   ```

2. Lancer l'environnement Docker :
   ```bash
   docker compose up -d
   ```

3. Ingérer les données (38 villes) :
   ```bash
   docker compose exec pipeline python src/solarops/ingest.py
   ```

4. Exécuter les transformations dbt :
   ```bash
   docker compose exec dbt bash -c "cd /app/solarops_dbt && dbt run && dbt test"
   ```

5. Lancer l'API, le Dashboard et MLflow (dans trois terminaux séparés) :
   ```bash
   docker compose exec pipeline uvicorn solarops.api:app --host 0.0.0.0 --port 8000
   docker compose exec pipeline streamlit run src/solarops/dashboard.py --server.port 8501
   docker compose exec pipeline mlflow ui --backend-store-uri sqlite:////app/mlflow.db --host 0.0.0.0 --port 5000
   ```

## 5. Captures d'écran
*(Ajoute ici tes captures d'écran)*
- **Dashboard Streamlit** (avec la courbe et le GPS)
- **MLflow** (avec le Skill Score)
- **Rapport Evidently** (avec le Data Drift)
- **Dashboard Grafana** (avec les métriques API)

## 6. Auteur
**Samira Elyaagoubi** - [GitHub](https://github.com/samiraelyaagoubi2022)
```

---

### 🚀 Dernières actions :
1. Crée le fichier `README.md` et colle le texte.
2. **Glisse-dépose tes 4 captures d'écran** dans l'interface GitHub (elles s'ajouteront automatiquement dans le README).
3. Fais ton `git push` final.
4. Va sur GitHub et clique sur **"Merge pull request"** pour fusionner ta branche dans `main`.

**Félicitations, tu as terminé l'intégralité du projet SolarOps Maroc !** 🎉 
C'est un projet de niveau ingénieur, prêt pour les entretiens de stage PFE. Dis-moi quand le README est en ligne !