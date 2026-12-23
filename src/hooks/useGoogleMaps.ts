import { useEffect, useState } from "react";

declare global {
  interface Window {
    google?: any;
    __googleMapsPromise?: Promise<void>;
  }
}

/**
 * Charge le script Google Maps une seule fois et expose un état "ready".
 * @param apiKey Votre clé API Google Maps
 */
export function useGoogleMaps(apiKey: string) {
  const [ready, setReady] = useState<boolean>(
    typeof window !== "undefined" && !!window.google?.maps,
  );
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (ready) return;

    // Réutilise la promesse si déjà en cours de chargement
    if (!window.__googleMapsPromise) {
      window.__googleMapsPromise = new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error("Échec du chargement de Google Maps"));
        document.head.appendChild(script);
      });
    }

    let cancelled = false;
    window.__googleMapsPromise
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, ready]);

  return { ready, error };
}
