// Position du soleil (formules NOAA simplifiées, précision < 1°).
// Remplace l'ancienne formule approximative du dashboard.
const RAD = Math.PI / 180;

export function solarZenith(date: Date, lat: number, lon: number): number {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86_400_000);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;

  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hours - 12) / 24);

  const equationOfTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));

  const declination =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);

  const trueSolarTime = hours * 60 + equationOfTime + 4 * lon;
  const hourAngle = (trueSolarTime / 4 - 180) * RAD;

  const cosZenith =
    Math.sin(lat * RAD) * Math.sin(declination) +
    Math.cos(lat * RAD) * Math.cos(declination) * Math.cos(hourAngle);

  return Math.acos(Math.max(-1, Math.min(1, cosZenith))) / RAD;
}
