import logging
import sys

import pandas as pd
from evidently.metric_preset import DataDriftPreset
from evidently.report import Report

# Configuration du logging professionnel
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Seuil de tolérance : si plus de 10% des colonnes dérivent, on réentraîne
DRIFT_THRESHOLD = 0.10 

def generate_drift_report(data_path: str, output_html: str) -> None:
    """
    Calcule la dérive des données (Data Drift) entre la période d'entraînement
    et la période de production, et déclenche une alerte si nécessaire.
    """
    logger.info("Chargement des données depuis le fichier Parquet...")
    try:
        df = pd.read_parquet(data_path)
    except FileNotFoundError:
        logger.error(f"Fichier introuvable : {data_path}")
        sys.exit(1)

    df['time_utc'] = pd.to_datetime(df['time_utc'])
    
    # Découpage temporel (Référence vs Production)
    train = df[df['time_utc'] < '2024-01-01'].copy()
    test = df[df['time_utc'] >= '2024-01-01'].copy()
    
    # Filtrage des heures de nuit pour ne garder que la journée
    train = train[train['shortwave_radiation'] > 10].dropna()
    test = test[test['shortwave_radiation'] > 10].dropna()

    features = [
        'temperature_2m', 'relative_humidity_2m', 'cloud_cover', 
        'wind_speed_10m', 'target_power_kw'
    ]
    
    logger.info("Génération du rapport Evidently...")
    report = Report(metrics=[DataDriftPreset()])
    report.run(reference_data=train[features], current_data=test[features])
    
    # 1. Sauvegarde du rapport visuel
    report.save_html(output_html)
    logger.info(f"Rapport visuel sauvegardé : {output_html}")

    # 2. Extraction des métriques pour la prise de décision automatique
    results = report.as_dict()
    drift_metrics = results['metrics'][0]['result']
    drift_share = drift_metrics['share_of_drifted_columns']
    
    logger.info("=" * 50)
    logger.info("RESULTATS DU MONITORING DE DERIVE")
    logger.info("=" * 50)
    logger.info(f"Part des colonnes ayant dérivé : {drift_share:.2%}")

    # 3. Logique MLOps (Quality Gate)
    if drift_share > DRIFT_THRESHOLD:
        logger.warning("ALERTE : Dérive des données supérieure au seuil critique.")
        logger.warning("ACTION : Déclenchement de l'entraînement du modèle Challenger.")
        # sys.exit(1) permet de faire échouer un job CI/CD pour notifier l'équipe
        sys.exit(1) 
    else:
        logger.info("Aucune dérive critique détectée. Le modèle Champion reste fiable.")
        sys.exit(0)

if __name__ == "__main__":
    generate_drift_report(
        data_path='/app/data/fct_solar_features.parquet',
        output_html='rapport_derive.html'
    )