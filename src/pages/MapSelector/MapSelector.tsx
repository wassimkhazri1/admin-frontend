import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SelectedLocation,
  LocationSelectedMessage,
  DEFAULT_LAT,
  DEFAULT_LNG,
} from '../../types/location';
import { useGoogleMaps } from '../../hooks/useGoogleMaps';
import './MapSelector.scss';

const GOOGLE_MAPS_API_KEY = process.env.VITE_GOOGLE_MAPS_API_KEY || '';

const MapSelector: React.FC = () => {
  const [searchParams] = useSearchParams();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const initialLat = parseFloat(searchParams.get('lat') || '') || DEFAULT_LAT;
  const initialLng = parseFloat(searchParams.get('lng') || '') || DEFAULT_LNG;

  const [selectedLocation, setSelectedLocation] = useState<SelectedLocation>({
    lat: initialLat,
    lng: initialLng,
  });
  const [coordsDisplay, setCoordsDisplay] = useState<string>('Aucune position sélectionnée');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const { ready, error } = useGoogleMaps(GOOGLE_MAPS_API_KEY);

  // Met à jour la position (marqueur + carte + affichage)
  const updateLocation = (lat: number, lng: number) => {
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setErrorMessage('Coordonnées invalides');
      return;
    }

    if (markerRef.current) {
      markerRef.current.setPosition({ lat, lng });
    }
    if (mapRef.current) {
      mapRef.current.panTo({ lat, lng });
    }

    setSelectedLocation({ lat, lng });
    setCoordsDisplay(`Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`);
  };

  // Initialisation de la carte dès que Google Maps est prêt
  useEffect(() => {
    if (!ready || !mapContainerRef.current || mapRef.current) return;

    const google = window.google;

    try {
      mapRef.current = new google.maps.Map(mapContainerRef.current, {
        center: { lat: initialLat, lng: initialLng },
        zoom: 15,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
      });

      markerRef.current = new google.maps.Marker({
        position: { lat: initialLat, lng: initialLng },
        map: mapRef.current,
        draggable: true,
        animation: google.maps.Animation.DROP,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: '#1976d2',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
          strokeOpacity: 1,
        },
      });

      // Init de l'affichage
      updateLocation(initialLat, initialLng);

      // Clic sur la carte
      mapRef.current.addListener('click', (event: any) => {
        updateLocation(event.latLng.lat(), event.latLng.lng());
      });

      // Drag du marqueur
      markerRef.current.addListener('dragend', (event: any) => {
        updateLocation(event.latLng.lat(), event.latLng.lng());
      });
    } catch (err) {
      console.error("Erreur lors de l'initialisation de la carte:", err);
      setErrorMessage('Erreur lors du chargement de Google Maps');
    }

    // Nettoyage
    return () => {
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      mapRef.current = null;
    };
  }, [ready, initialLat, initialLng]);

  // Auto-effacement du message d'erreur
  useEffect(() => {
    if (!errorMessage) return;
    const timeout = setTimeout(() => setErrorMessage(''), 5000);
    return () => clearTimeout(timeout);
  }, [errorMessage]);

  const confirmLocation = () => {
    if (!selectedLocation) return;
    try {
      if (window.opener) {
        const message: LocationSelectedMessage = {
          type: 'LOCATION_SELECTED',
          latitude: selectedLocation.lat,
          longitude: selectedLocation.lng,
        };
        window.opener.postMessage(message, window.location.origin);
      }
      window.close();
    } catch (err) {
      console.error('Erreur lors de la confirmation:', err);
      setErrorMessage('Erreur lors de la confirmation de la position');
    }
  };

  const cancel = () => window.close();

  return (
    <div className="map-selector">
      <div ref={mapContainerRef} className="map-selector__map" />

      <div className="map-selector__footer">
        <span className="map-selector__coords">{coordsDisplay}</span>
        <div className="map-selector__actions">
          <button className="btn btn--secondary" onClick={cancel}>
            Annuler
          </button>
          <button className="btn btn--primary" onClick={confirmLocation}>
            Confirmer
          </button>
        </div>
      </div>

      {errorMessage && <div className="map-selector__error">{errorMessage}</div>}
      {error && <div className="map-selector__error">Impossible de charger Google Maps</div>}
    </div>
  );
};

export default MapSelector;