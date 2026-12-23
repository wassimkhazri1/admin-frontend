import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  InputAdornment,
} from '@mui/material';
import PlaceIcon from '@mui/icons-material/Place';
import { FleetService } from '../../core/services/fleet';
import { LocationSelectedMessage, DEFAULT_LAT, DEFAULT_LNG } from '../../types/location';

interface AddScooterDialogProps {
  open: boolean;
  onClose: (refresh: boolean) => void;
}

const AddScooterDialog: React.FC<AddScooterDialogProps> = ({ open, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    numero_serie: '',
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    niveau_batterie: 100,
  });

  const mapSelectorWindowRef = useRef<Window | null>(null);

  const fleetService = new FleetService();

  // ---- Gestion du message venant de la popup ----
  const handleMapMessage = (event: MessageEvent) => {
    // Sécurité : n'accepter que les messages de même origine
    if (event.origin !== window.location.origin) return;

    const data = event.data as LocationSelectedMessage;
    if (data?.type !== 'LOCATION_SELECTED') return;

    const { latitude, longitude } = data;

    setFormData((prev) => ({
      ...prev,
      latitude,
      longitude,
    }));

    // Fermer la popup si encore ouverte
    if (mapSelectorWindowRef.current && !mapSelectorWindowRef.current.closed) {
      mapSelectorWindowRef.current.close();
    }
    mapSelectorWindowRef.current = null;

    // Retirer le listener (nettoyage)
    window.removeEventListener('message', handleMapMessage);
  };

  // Nettoyage si le dialogue est fermé
  useEffect(() => {
    return () => {
      window.removeEventListener('message', handleMapMessage);
      if (mapSelectorWindowRef.current && !mapSelectorWindowRef.current.closed) {
        mapSelectorWindowRef.current.close();
      }
      mapSelectorWindowRef.current = null;
    };
  }, []);

  // ---- Ouverture de la popup de sélection ----
  const openMapSelector = () => {
    const lat = formData.latitude || DEFAULT_LAT;
    const lng = formData.longitude || DEFAULT_LNG;

    const features =
      'width=800,height=600,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes';

    const url = `/map-selector?lat=${lat}&lng=${lng}`;

    mapSelectorWindowRef.current = window.open(url, 'MapSelector', features);

    // Écoute des messages de la popup (une seule fois)
    window.addEventListener('message', handleMapMessage);
  };

  // ---- Changement des champs texte ----
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  // ---- Soumission ----
  const handleSubmit = async () => {
    if (!formData.numero_serie) {
      setError('Le numéro de série est requis');
      return;
    }

    const batterie = Number(formData.niveau_batterie);
    if (isNaN(batterie) || batterie < 0 || batterie > 100) {
      setError('Le niveau de batterie doit être entre 0 et 100');
      return;
    }

    setLoading(true);
    try {
      await fleetService.createScooter({
        numero_serie: formData.numero_serie,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        niveau_batterie: batterie,
        //statut: 'disponible',
      });
      onClose(true);
    } catch (err) {
      setError("Erreur lors de l'ajout de la trottinette");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Nettoyage des listeners et de la popup
    window.removeEventListener('message', handleMapMessage);
    if (mapSelectorWindowRef.current && !mapSelectorWindowRef.current.closed) {
      mapSelectorWindowRef.current.close();
    }
    onClose(false);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Ajouter une trottinette</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Numéro de série"
            name="numero_serie"
            value={formData.numero_serie}
            onChange={handleChange}
            required
            fullWidth
          />

          {/* Champs latitude / longitude en lecture seule + bouton carte */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Latitude"
              value={Number(formData.latitude).toFixed(6)}
              slotProps={{ 
                input: { readOnly: true }
            }}
              fullWidth
            />
            <TextField
              label="Longitude"
              value={Number(formData.longitude).toFixed(6)}
             slotProps={{ 
                input: { readOnly: true }
            }}
              fullWidth
            />
          </Box>

          <Button
            variant="outlined"
            startIcon={<PlaceIcon />}
            onClick={openMapSelector}
            sx={{ alignSelf: 'flex-start' }}
          >
            Choisir sur la carte
          </Button>

          <TextField
            label="Niveau de batterie (%)"
            name="niveau_batterie"
            value={formData.niveau_batterie}
            onChange={handleChange}
            type="number"
            error={
              formData.niveau_batterie !== 0 &&
              (Number(formData.niveau_batterie) < 0 || Number(formData.niveau_batterie) > 100)
            }
            helperText={
              Number(formData.niveau_batterie) < 0 || Number(formData.niveau_batterie) > 100
                ? 'La batterie doit être entre 0 et 100%'
                : ''
            }
            slotProps={{ 
                htmlInput: { min: 0, max: 100, step: 1 }
            }}
            fullWidth
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Annuler</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Ajout en cours...' : 'Ajouter'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddScooterDialog;