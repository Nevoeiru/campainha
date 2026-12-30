export default function requestUserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Seu navegador não oferece suporte à localização.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error('Permita a localização no navegador para confirmar que você está na portaria.'));
          return;
        }
        if (error.code === error.TIMEOUT) {
          reject(new Error('Tempo esgotado ao obter sua localização. Tente novamente.'));
          return;
        }
        reject(new Error('Não foi possível obter sua localização agora.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  });
}
