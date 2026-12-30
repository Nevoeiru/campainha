const EARTH_RADIUS_METERS = 6371000;
const MAX_ACCURACY_ALLOWANCE_METERS = 80;

export default function checkGeofence(location, env = process.env) {
  const rawLat = env.BUILDING_LAT;
  const rawLng = env.BUILDING_LNG;

  if (!rawLat || !rawLng) {
    return { allowed: true, enabled: false };
  }

  const targetLat = Number(rawLat);
  const targetLng = Number(rawLng);
  if (!Number.isFinite(targetLat) || !Number.isFinite(targetLng)) {
    return { allowed: true, enabled: false };
  }

  if (!location || typeof location !== 'object') {
    return {
      allowed: false,
      enabled: true,
      error: 'Permita o acesso à localização para confirmar que você está na portaria.',
    };
  }

  const lat = Number(location.lat);
  const lng = Number(location.lng);
  const accuracy = Number(location.accuracy);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {
      allowed: false,
      enabled: true,
      error: 'Não foi possível ler sua localização. Tente novamente.',
    };
  }

  const radius = Number(env.BUILDING_RADIUS_METERS);
  const maxRadius = Number.isFinite(radius) && radius > 0 ? radius : 150;
  const accuracyAllowance = Number.isFinite(accuracy)
    ? Math.min(Math.max(accuracy, 0), MAX_ACCURACY_ALLOWANCE_METERS)
    : 0;

  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat - targetLat);
  const dLng = toRad(lng - targetLng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const a =
    sinLat * sinLat +
    Math.cos(toRad(targetLat)) * Math.cos(toRad(lat)) * sinLng * sinLng;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceMeters = EARTH_RADIUS_METERS * c;

  if (distanceMeters > maxRadius + accuracyAllowance) {
    return {
      allowed: false,
      enabled: true,
      distanceMeters: Math.round(distanceMeters),
      error: 'A campainha só pode ser acionada por quem está próximo à portaria.',
    };
  }

  return {
    allowed: true,
    enabled: true,
    distanceMeters: Math.round(distanceMeters),
  };
}
