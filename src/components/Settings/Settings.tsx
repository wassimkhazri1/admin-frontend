import React, { useEffect, useState } from 'react';
import { Box, Button, Paper, TextField, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import tarifApi from '../../api/tarifApi';

const Settings: React.FC = () => {
  const [deverrouillage, setDeverrouillage] = useState('');
  const [parMinute, setParMinute] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    tarifApi
      .getCurrent()
      .then((t) => {
        setDeverrouillage(String(t.prix_deverrouillage));
        setParMinute(String(t.prix_par_minute));
      })
      .catch(() => {});
  }, []);

  const enregistrer = async () => {
    setEnvoi(true);
    try {
      await tarifApi.update({
        prix_deverrouillage: Number(deverrouillage),
        prix_par_minute: Number(parMinute),
      });
      toast.success('Tarif enregistré');
    } catch {
      // l'intercepteur axios affiche déjà l'erreur
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Paramètres</Typography>
      <Paper sx={{ p: 3, maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h6">Tarifs (DT)</Typography>
        <TextField
          type="number"
          label="Prix de déverrouillage"
          value={deverrouillage}
          onChange={(e) => setDeverrouillage(e.target.value)}
        />
        <TextField
          type="number"
          label="Prix par minute"
          value={parMinute}
          onChange={(e) => setParMinute(e.target.value)}
        />
        <Button
          variant="contained"
          onClick={enregistrer}
          disabled={envoi || !deverrouillage || !parMinute}
        >
          Enregistrer
        </Button>
      </Paper>
    </Box>
  );
};

export default Settings;