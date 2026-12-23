// src/components/Scooter/ScooterDetailsDialog.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Divider,
  Grid,
  Paper,
  LinearProgress,
  IconButton,
  Tooltip,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
} from '@mui/material';
import {
  Close as CloseIcon,
  LocationOn as LocationIcon,
  BatteryChargingFull as BatteryIcon,
  Speed as SpeedIcon,
  Thermostat as TemperatureIcon,
  Build as BuildIcon,
  History as HistoryIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  ElectricScooter as ScooterIcon,
  Person as UserIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { FleetService } from '../../core/services/fleet';
import { Scooter, MaintenanceRecord } from '../../core/models/scooter.model';
const fleetService = new FleetService();
interface ScooterDetailsDialogProps {
  open: boolean;
  scooter: Scooter | null;
  onClose: () => void;
  onUpdate?: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`scooter-tabpanel-${index}`}
      aria-labelledby={`scooter-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const ScooterDetailsDialog: React.FC<ScooterDetailsDialogProps> = ({
  open,
  scooter,
  onClose,
  onUpdate,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState<MaintenanceRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [editedScooter, setEditedScooter] = useState<Scooter | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Charger l'historique quand le dialogue s'ouvre
  useEffect(() => {
    if (open && scooter) {
      loadHistory();
      setEditedScooter({ ...scooter });
    }
  }, [open, scooter]);

  const loadHistory = async () => {
    if (!scooter) return;
    setIsLoadingHistory(true);
    try {
      const data = await fleetService.getScooterHistory(scooter.id_trottinette);
      setHistory(data);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
      // Données mockées si l'API n'est pas disponible
      // setHistory([
      //   {
      //     id: 1,
      //     date: new Date('2024-01-15'),
      //     type: 'routine',
      //     description: 'Maintenance régulière - vérification complète',
      //     cost: 45.00,
      //     technician: 'Jean Dupont',
      //   },
      //   {
      //     id: 2,
      //     date: new Date('2024-01-10'),
      //     type: 'repair',
      //     description: 'Remplacement de la batterie',
      //     cost: 120.00,
      //     technician: 'Marie Martin',
      //   },
      //   {
      //     id: 3,
      //     date: new Date('2024-01-05'),
      //     type: 'inspection',
      //     description: 'Inspection sécurité',
      //     cost: 30.00,
      //     technician: 'Pierre Durand',
      //   },
      // ]);
      setHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Annuler les modifications
      setEditedScooter(scooter ? { ...scooter } : null);
    }
    setIsEditing(!isEditing);
  };

  const handleFieldChange = (field: keyof Scooter, value: any) => {
    if (editedScooter) {
      setEditedScooter({
        ...editedScooter,
        [field]: value,
      });
    }
  };

  const handleSave = async () => {
    if (!editedScooter || !scooter) return;

    setIsSaving(true);
    try {
      const updatedData = {
        numeroSerie: editedScooter.numero_serie,
        latitude: editedScooter.latitude,
        longitude: editedScooter.longitude,
        niveauBatterie: editedScooter.niveau_batterie,
        statut: editedScooter.statut,
      };

      await fleetService.updateScooter(scooter.id_trottinette, updatedData);
      
      setSnackbar({
        open: true,
        message: 'Trottinette mise à jour avec succès',
        severity: 'success',
      });

      setIsEditing(false);
      if (onUpdate) {
        onUpdate();
      }
    } catch (error: any) {
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Erreur lors de la mise à jour',
        severity: 'error',
      });
      console.error('Erreur lors de la mise à jour:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      disponible: '#4CAF50',
      en_location: '#FF9800',
      maintenance: '#F44336',
      hors_service: '#9E9E9E',
    };
    return colors[status] || '#666';
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      disponible: 'Disponible',
      en_location: 'En location',
      maintenance: 'En maintenance',
      hors_service: 'Hors service',
    };
    return labels[status] || status;
  };

  const getBatteryColor = (level: number): string => {
    if (level > 80) return '#4CAF50';
    if (level > 40) return '#FF9800';
    return '#F44336';
  };

  const getBatteryStatus = (level: number): { label: string; icon: React.ReactNode } => {
    if (level > 80) {
      return { label: 'Excellente', icon: <CheckCircleIcon sx={{ color: '#4CAF50' }} /> };
    } else if (level > 60) {
      return { label: 'Bonne', icon: <CheckCircleIcon sx={{ color: '#8BC34A' }} /> };
    } else if (level > 40) {
      return { label: 'Moyenne', icon: <WarningIcon sx={{ color: '#FF9800' }} /> };
    } else if (level > 20) {
      return { label: 'Faible', icon: <WarningIcon sx={{ color: '#F44336' }} /> };
    } else {
      return { label: 'Critique', icon: <ErrorIcon sx={{ color: '#D32F2F' }} /> };
    }
  };

  const getMaintenanceTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      routine: 'Maintenance régulière',
      repair: 'Réparation',
      inspection: 'Inspection',
    };
    return labels[type] || type;
  };

  const getMaintenanceTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      routine: '#2196F3',
      repair: '#F44336',
      inspection: '#FF9800',
    };
    return colors[type] || '#666';
  };

  if (!scooter) {
    return null;
  }

  const displayData = isEditing ? editedScooter : scooter;
  const batteryStatus = getBatteryStatus(displayData?.niveau_batterie || 0);

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
  slotProps={{
    paper: {
      sx: {
        borderRadius: 2,
        maxHeight: '90vh',
      },
    },
  }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid #eee',
          pb: 2,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ScooterIcon color="primary" />
            <Typography variant="h6">
              Détails de la trottinette
            </Typography>
            <Chip
              label={getStatusLabel(displayData?.statut || '')}
              size="small"
              sx={{
                backgroundColor: getStatusColor(displayData?.statut || ''),
                color: 'white',
                fontWeight: 500,
              }}
            />
          </Box>
          <Box>
            <Tooltip title={isEditing ? "Annuler" : "Modifier"}>
              <IconButton onClick={handleEditToggle} size="small">
                {isEditing ? <CancelIcon /> : <EditIcon />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Fermer">
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 0 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab label="Informations" icon={<ScooterIcon />} iconPosition="start" />
            <Tab label="Historique" icon={<HistoryIcon />} iconPosition="start" />
            <Tab label="Maintenance" icon={<BuildIcon />} iconPosition="start" />
          </Tabs>

          {/* Onglet Informations */}
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={3}>
              {/* Informations générales */}
              <Grid size={{ xs: 12 }}>
                <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="textSecondary">
                        ID
                      </Typography>
                      <Typography variant="body1">
                        #{displayData?.id_trottinette}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="textSecondary">
                        Numéro de série
                      </Typography>
                      {isEditing ? (
                        <TextField
                          fullWidth
                          size="small"
                          value={editedScooter?.numero_serie || ''}
                          onChange={(e) => handleFieldChange('numero_serie', e.target.value)}
                        />
                      ) : (
                        <Typography variant="body1">
                          {displayData?.numero_serie}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Position */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    <LocationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Position
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="textSecondary">
                        Latitude
                      </Typography>
                      {isEditing ? (
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          value={editedScooter?.latitude || 0}
                          onChange={(e) => handleFieldChange('latitude', parseFloat(e.target.value))}
                        />
                      ) : (
                        <Typography variant="body2">
                          {Number(Number(displayData?.latitude).toFixed(6))}
                        </Typography>
                      )}
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="textSecondary">
                        Longitude
                      </Typography>
                      {isEditing ? (
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          value={editedScooter?.longitude || 0}
                          onChange={(e) => handleFieldChange('longitude', parseFloat(e.target.value))}
                        />
                      ) : (
                        <Typography variant="body2">
                          {Number(Number(displayData?.longitude).toFixed(6))}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Batterie */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    <BatteryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Batterie
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      {isEditing ? (
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          value={editedScooter?.niveau_batterie || 0}
                          onChange={(e) => handleFieldChange('niveau_batterie', parseInt(e.target.value))}
                          slotProps={{
    htmlInput: { min: 0, max: 100 }
  }}
                        />
                      ) : (
                        <>
                          <LinearProgress
                            variant="determinate"
                            value={displayData?.niveau_batterie || 0}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              backgroundColor: '#e0e0e0',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: getBatteryColor(displayData?.niveau_batterie || 0),
                              },
                            }}
                          />
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                            <Typography variant="caption" color="textSecondary">
                              {displayData?.niveau_batterie}%
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {batteryStatus.icon}
                              <Typography variant="caption" color="textSecondary">
                                {batteryStatus.label}
                              </Typography>
                            </Box>
                          </Box>
                        </>
                      )}
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              {/* Statut */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    <ScooterIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Statut
                  </Typography>
                  {isEditing ? (
                    <FormControl fullWidth size="small">
                      <Select
                        value={editedScooter?.statut || ''}
                        onChange={(e) => handleFieldChange('statut', e.target.value)}
                      >
                        <MenuItem value="disponible">Disponible</MenuItem>
                        <MenuItem value="en_location">En location</MenuItem>
                        <MenuItem value="maintenance">En maintenance</MenuItem>
                        <MenuItem value="hors_service">Hors service</MenuItem>
                      </Select>
                    </FormControl>
                  ) : (
                    <Chip
                      label={getStatusLabel(displayData?.statut || '')}
                      sx={{
                        backgroundColor: getStatusColor(displayData?.statut || ''),
                        color: 'white',
                        fontWeight: 500,
                      }}
                    />
                  )}
                </Paper>
              </Grid>

              {/* Informations supplémentaires */}
              {/* <Grid item xs={12} md={6}> */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Dates
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid size={{xs:12}}>
                      <Typography variant="caption" color="textSecondary">
                        Créé le
                      </Typography>
                      <Typography variant="body2">
                        {displayData?.createdAt 
                          ? new Date(displayData.createdAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A'
                        }
                      </Typography>
                    </Grid>
                    <Grid size={{xs:12}}>
                      <Typography variant="caption" color="textSecondary">
                        Dernière mise à jour
                      </Typography>
                      <Typography variant="body2">
                        {displayData?.updatedAt 
                          ? new Date(displayData.updatedAt).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'N/A'
                        }
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Onglet Historique */}
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1">
                Historique des maintenances
              </Typography>
              <Button
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadHistory}
                disabled={isLoadingHistory}
              >
                Actualiser
              </Button>
            </Box>

            {isLoadingHistory ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={32} />
              </Box>
            ) : history.length === 0 ? (
              <Alert severity="info">
                Aucun historique de maintenance trouvé pour cette trottinette.
              </Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell align="right">Coût (€)</TableCell>
                      <TableCell>Technicien</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {history.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          {new Date(record.date).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getMaintenanceTypeLabel(record.type)}
                            size="small"
                            sx={{
                              backgroundColor: getMaintenanceTypeColor(record.type),
                              color: 'white',
                            }}
                          />
                        </TableCell>
                        <TableCell>{record.description}</TableCell>
                        <TableCell align="right">
                          {record.cost.toFixed(2)} €
                        </TableCell>
                        <TableCell>{record.technician}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* Onglet Maintenance */}
          <TabPanel value={tabValue} index={2}>
            <Alert severity="info" sx={{ mb: 3 }}>
              Actions de maintenance disponibles pour cette trottinette.
            </Alert>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#f5f5f5',
                    },
                  }}
                  onClick={() => {
                    // Action de maintenance
                  }}
                >
                  <BuildIcon sx={{ fontSize: 40, color: '#2196F3' }} />
                  <Typography variant="subtitle2" sx={{ mt: 1 }}>
                    Maintenance régulière
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Vérification complète de la trottinette
                  </Typography>
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#f5f5f5',
                    },
                  }}
                  onClick={() => {
                    // Action de réparation
                  }}
                >
                  <BuildIcon sx={{ fontSize: 40, color: '#F44336' }} />
                  <Typography variant="subtitle2" sx={{ mt: 1 }}>
                    Réparation
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Réparation spécifique de la trottinette
                  </Typography>
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#f5f5f5',
                    },
                  }}
                  onClick={() => {
                    // Action d'inspection
                  }}
                >
                  <BuildIcon sx={{ fontSize: 40, color: '#FF9800' }} />
                  <Typography variant="subtitle2" sx={{ mt: 1 }}>
                    Inspection
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Inspection de sécurité
                  </Typography>
                </Paper>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: '#f5f5f5',
                    },
                  }}
                  onClick={() => {
                    // Action de remplacement batterie
                  }}
                >
                  <BatteryIcon sx={{ fontSize: 40, color: '#4CAF50' }} />
                  <Typography variant="subtitle2" sx={{ mt: 1 }}>
                    Remplacement batterie
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    Remplacement de la batterie
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </TabPanel>
        </DialogContent>

        <DialogActions sx={{ borderTop: '1px solid #eee', p: 2 }}>
          {isEditing ? (
            <>
              <Button onClick={handleEditToggle} disabled={isSaving}>
                Annuler
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={isSaving ? <CircularProgress size={20} /> : <SaveIcon />}
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </>
          ) : (
            <Button onClick={onClose}>Fermer</Button>
          )}
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ScooterDetailsDialog;