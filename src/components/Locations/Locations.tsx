import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, MenuItem, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import locationApi, { Location } from '../../api/locationApi';

type Ligne = Location & {
  reservation?: {
    client?: { nom?: string; email?: string };
    trottinette?: { numero_serie?: string };
  };
};

const date = (d: string | null) =>
  d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const Locations: React.FC = () => {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState('toutes');
  const [page, setPage] = useState(0);
  const [parPage, setParPage] = useState(10);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(false);
    try {
      setLignes(await locationApi.getAllLocations());
    } catch {
      setErreur(true);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const terme = recherche.trim().toLowerCase();
  const filtrees = lignes.filter((l) => {
    if (statut === 'en_cours' && l.date_fin) return false;
    if (statut === 'terminees' && !l.date_fin) return false;
    const r = l.reservation;
    return [r?.client?.nom, r?.client?.email, r?.trottinette?.numero_serie]
      .join(' ')
      .toLowerCase()
      .includes(terme);
  });

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Locations</Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <TextField
          size="small"
          label="Client ou trottinette"
          value={recherche}
          onChange={(e) => { setRecherche(e.target.value); setPage(0); }}
        />
        <TextField
          select
          size="small"
          label="Statut"
          value={statut}
          onChange={(e) => { setStatut(e.target.value); setPage(0); }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="toutes">Toutes</MenuItem>
          <MenuItem value="en_cours">En cours</MenuItem>
          <MenuItem value="terminees">Terminées</MenuItem>
        </TextField>
        <Button variant="outlined" onClick={charger}>Actualiser</Button>
      </Box>

      {erreur && <Alert severity="error">Impossible de charger les locations.</Alert>}
      {chargement && <CircularProgress />}

      {!chargement && !erreur && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                {['ID', 'Client', 'Trottinette', 'Début', 'Fin', 'Durée', 'Montant', 'Statut'].map((t) => (
                  <TableCell key={t}>{t}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">Aucune location</TableCell>
                </TableRow>
              )}
              {filtrees.slice(page * parPage, (page + 1) * parPage).map((l) => (
                <TableRow key={l.id_location} hover>
                  <TableCell>{l.id_location}</TableCell>
                  <TableCell>{l.reservation?.client?.nom ?? '—'}</TableCell>
                  <TableCell>{l.reservation?.trottinette?.numero_serie ?? '—'}</TableCell>
                  <TableCell>{date(l.date_debut)}</TableCell>
                  <TableCell>{date(l.date_fin)}</TableCell>
                  <TableCell>{l.date_fin ? `${l.duree ?? 0} min` : '—'}</TableCell>
                  <TableCell>{l.date_fin ? `${(l.tarifTotal ?? 0).toFixed(2)} DT` : '—'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      color={l.date_fin ? 'success' : 'warning'}
                      label={l.date_fin ? 'Terminée' : 'En cours'}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filtrees.length}
            page={page}
            rowsPerPage={parPage}
            onPageChange={(_e, p) => setPage(p)}
            onRowsPerPageChange={(e) => { setParPage(Number(e.target.value)); setPage(0); }}
            labelRowsPerPage="Lignes par page"
          />
        </TableContainer>
      )}
    </Box>
  );
};

export default Locations;