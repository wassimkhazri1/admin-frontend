import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Chip, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';
import axiosInstance from '../../api/axiosInstance';

interface Paiement {
  id_paiement: number;
  id_location: number;
  montant: string;
  date_paiement: string;
  moyen_paiement: string;
  statut_transaction: 'en_attente' | 'accepte' | 'refuse';
  location?: { reservation?: { client?: { nom?: string } } };
}

const statuts = {
  en_attente: { label: 'En attente', color: 'warning' as const },
  accepte: { label: 'Accepté', color: 'success' as const },
  refuse: { label: 'Refusé', color: 'error' as const },
};

const Payments: React.FC = () => {
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    axiosInstance
      .get<Paiement[]>('/payments')
      .then((r) => setPaiements(r.data))
      .catch(() => setErreur(true));
  }, []);

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Paiements</Typography>
      {erreur ? (
        <Alert severity="error">Impossible de charger les paiements.</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                {['ID', 'Client', 'Location', 'Date', 'Moyen', 'Montant', 'Statut'].map((t) => (
                  <TableCell key={t}>{t}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paiements.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">Aucun paiement</TableCell>
                </TableRow>
              )}
              {paiements.map((p) => (
                <TableRow key={p.id_paiement} hover>
                  <TableCell>{p.id_paiement}</TableCell>
                  <TableCell>{p.location?.reservation?.client?.nom ?? '—'}</TableCell>
                  <TableCell>#{p.id_location}</TableCell>
                  <TableCell>{new Date(p.date_paiement).toLocaleString('fr-FR')}</TableCell>
                  <TableCell>{p.moyen_paiement.replace(/_/g, ' ')}</TableCell>
                  <TableCell>{Number(p.montant).toFixed(3)} DT</TableCell>
                  <TableCell>
                    <Chip size="small" {...statuts[p.statut_transaction]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default Payments;