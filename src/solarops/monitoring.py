import pandas as pd
import duckdb
from evidently.report import Report
from evidently.metric_preset import DataDriftPreset

def generate_drift_report():
    print("Chargement des données depuis DuckDB...")
    # On lit directement le fichier Parquet (beaucoup plus robuste)
    df = pd.read_parquet('/app/data/fct_solar_features.parquet')
    
    # Découpage temporel (Entraînement vs Test)
    df['time_utc'] = pd.to_datetime(df['time_utc'])
    train = df[df['time_utc'] < '2024-01-01'].copy()
    test = df[df['time_utc'] >= '2024-01-01'].copy()
    
    # On ne garde que les heures de jour (pour comparer ce qui est comparable)
    train = train[train['shortwave_radiation'] > 10].dropna()
    test = test[test['shortwave_radiation'] > 10].dropna()

    # Les variables à surveiller (Features + Target)
    features = [
        'temperature_2m', 'relative_humidity_2m', 'cloud_cover', 
        'wind_speed_10m', 'target_power_kw'
    ]
    
    print("Génération du rapport Evidently...")
    report = Report(metrics=[DataDriftPreset()])
    report.run(reference_data=train[features], current_data=test[features])
    
    # Sauvegarde en HTML
    report.save_html("rapport_derive.html")
    print("✅ Rapport généré avec succès : rapport_derive.html")

if __name__ == "__main__":
    generate_drift_report()