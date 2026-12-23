// // src/components/Fleet/Fleet.tsx
// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   TablePagination,
//   TableSortLabel,
//   Paper,
//   TextField,
//   Select,
//   MenuItem,
//   FormControl,
//   InputLabel,
//   Button,
//   IconButton,
//   Menu,
//   MenuItem as MuiMenuItem,
//   Divider,
//   Chip,
//   CircularProgress,
//   Card,
//   CardContent,
//   Typography,
//   Box,
//   Snackbar,
//   Alert,
//   InputAdornment,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   LinearProgress,
//   Tooltip,
//   Fab,
// } from '@mui/material';
// import {
//   Add as AddIcon,
//   Refresh as RefreshIcon,
//   Search as SearchIcon,
//   MoreVert as MoreVertIcon,
//   Visibility as VisibilityIcon,
//   Build as BuildIcon,
//   CheckCircle as CheckCircleIcon,
//   Delete as DeleteIcon,
//   Error as ErrorIcon,
//   ElectricScooter as ElectricScooterIcon,
//   TrendingUp as TrendingUpIcon,
//   Cancel as CancelIcon,
//   PlayCircle as PlayCircleIcon,
//   Download as DownloadIcon,
//   Upload as UploadIcon,
//   History as HistoryIcon,
//   BatteryChargingFull as BatteryChargingIcon,
//   LocationOn as LocationIcon,
// } from '@mui/icons-material';
// import { debounce } from 'lodash';
// import { FleetService } from '../../core/services/fleet';
// import { Scooter, FleetStats, ScooterFilters, ScootersResponse } from '../../core/models/scooter.model';
// import AddScooterDialog from '../Scooter/AddScooterDialog';
// import ScooterDetailsDialog from '../Scooter/ScooterDetailsDialog';
// import './Fleet.scss';

// const Fleet: React.FC = () => {
//   // États
//   const fleetService = new FleetService();
//   const [dataSource, setDataSource] = useState<Scooter[]>([]);
//   const [fleetStats, setFleetStats] = useState<FleetStats>({
//     total: 0,
//     disponible: 0,
//     enLocation: 0,
//     enMaintenance: 0,
//     horsService: 0,
//     tauxDisponibilite: 0,
//   });
//   const [filters, setFilters] = useState<ScooterFilters>({
//     search: '',
//     status: 'all',
//     page: 0,
//     limit: 10,
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [isStatsLoading, setIsStatsLoading] = useState(false);
//   const [hasError, setHasError] = useState(false);
//   const [totalCount, setTotalCount] = useState(0);
//   const [orderBy, setOrderBy] = useState<keyof Scooter>('id_trottinette');
//   const [order, setOrder] = useState<'asc' | 'desc'>('asc');
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
//   const [selectedScooter, setSelectedScooter] = useState<Scooter | null>(null);
//   const [openAddDialog, setOpenAddDialog] = useState(false);
//   const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
//   const [snackbar, setSnackbar] = useState<{
//     open: boolean;
//     message: string;
//     severity: 'success' | 'error' | 'info' | 'warning';
//   }>({
//     open: false,
//     message: '',
//     severity: 'info',
//   });
//   const [uploading, setUploading] = useState(false);
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [openImportDialog, setOpenImportDialog] = useState(false);

//   // Chargement des données
//   const loadScooters = useCallback(async () => {
//     setIsLoading(true);
//     setHasError(false);
//     try {
//       const response: ScootersResponse = await fleetService.getAllScooters({
//         ...filters,
//         status: filters.status === 'all' ? undefined : filters.status,
//         page: filters.page ? filters.page + 1 : 1,
//       });
      
//       // Si la réponse est paginée
//       if (Array.isArray(response)) {
//         setDataSource(response);
//         // setTotalCount(response.length);
//         setFleetStats((prevStats) => ({
//           ...prevStats,
//           total: response.length,
//         }));
//       // } else if (response.data) {
//       //   setDataSource(response.data);
//       //   setTotalCount(response.total || response.data.length);
//       } else {
//         setDataSource(response.data);
//         setTotalCount(response.total || response.data.length);
//       }
      
//       setIsLoading(false);
//     } catch (error) {
//       setHasError(true);
//       setIsLoading(false);
//       showNotification('Erreur lors du chargement de la flotte', 'error');
//       console.error('Erreur loadScooters:', error);
//     }
//   }, [filters]);

//   const loadStats = useCallback(async () => {
//     setIsStatsLoading(true);
//     try {
//       const stats = await fleetService.getFleetStats();
//       setFleetStats(stats);
//     } catch (error) {
//       console.error('Erreur loadStats:', error);
//     } finally {
//       setIsStatsLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadScooters();
//     loadStats();
//   }, [loadScooters, loadStats]);

//   // Filtrage et tri côté client (si l'API ne le fait pas)
//   const filteredData = useMemo(() => {
//     let filtered = [...dataSource];
    
//     // Filtre de recherche côté client (si l'API ne le fait pas)
//     if (filters.search && filters.search.length > 0) {
//       const term = filters.search.toLowerCase().trim();
//       filtered = filtered.filter(
//         (scooter) =>
//           scooter.numero_serie.toLowerCase().includes(term) ||
//           scooter.id_trottinette.toString().includes(term)
//       );
//     }
    
//     // Filtre de statut côté client
//     if (filters.status && filters.status !== 'all') {
//       filtered = filtered.filter((scooter) => scooter.statut === filters.status);
//     }
    
//     // Tri
//     if (orderBy) {
//       filtered.sort((a, b) => {
//         const aValue = a[orderBy];
//         const bValue = b[orderBy];
//         if (typeof aValue === 'string' && typeof bValue === 'string') {
//           return order === 'asc'
//             ? aValue.localeCompare(bValue)
//             : bValue.localeCompare(aValue);
//         }
//         if (typeof aValue === 'number' && typeof bValue === 'number') {
//           return order === 'asc' ? aValue - bValue : bValue - aValue;
//         }
//         if (aValue instanceof Date && bValue instanceof Date) {
//           return order === 'asc' 
//             ? aValue.getTime() - bValue.getTime()
//             : bValue.getTime() - aValue.getTime();
//         }
//         return 0;
//       });
//     }
    
//     return filtered;
//   }, [dataSource, filters.search, filters.status, orderBy, order]);

//   // Pagination
//   const paginatedData = useMemo(() => {
//     const start = (filters.page || 0) * (filters.limit || 10);
//     return filteredData.slice(start, start + (filters.limit || 10));
//   }, [filteredData, filters.page, filters.limit]);

//   // Gestionnaires d'événements
//   const showNotification = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'info') => {
//     setSnackbar({ open: true, message, severity });
//   };

//   const handleSearchChange = useCallback(
//     debounce((value: string) => {
//       setFilters(prev => ({ ...prev, search: value, page: 0 }));
//     }, 300),
//     []
//   );

//   const handleStatusChange = (status: string) => {
//     setFilters(prev => ({ ...prev, status, page: 0 }));
//   };

//   const handleSortRequest = (property: keyof Scooter) => {
//     const isAsc = orderBy === property && order === 'asc';
//     setOrder(isAsc ? 'desc' : 'asc');
//     setOrderBy(property);
//   };

//   const handleChangePage = (_event: unknown, newPage: number) => {
//     setFilters(prev => ({ ...prev, page: newPage }));
//   };

//   const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setFilters(prev => ({ ...prev, limit: parseInt(event.target.value, 10), page: 0 }));
//   };

//   const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, scooter: Scooter) => {
//     setAnchorEl(event.currentTarget);
//     setSelectedScooter(scooter);
//   };

//   const handleMenuClose = () => {
//     setAnchorEl(null);
//   };

//   const handleAddScooter = () => {
//     setOpenAddDialog(true);
//   };

//   const handleAddScooterClose = async (refresh: boolean) => {
//     setOpenAddDialog(false);
//     if (refresh) {
//       await loadScooters();
//       await loadStats();
//       showNotification('Trottinette ajoutée avec succès', 'success');
//     }
//   };

//   const handleViewDetails = (scooter: Scooter) => {
//     setSelectedScooter(scooter);
//     setOpenDetailsDialog(true);
//     handleMenuClose();
//   };

//   const handleUpdateStatus = async (scooter: Scooter, newStatus: string) => {
//     try {
//       await fleetService.updateScooterStatus(scooter.id_trottinette, newStatus);
//       showNotification('Statut mis à jour avec succès', 'success');
//       await loadScooters();
//       await loadStats();
//     } catch (error: any) {
//       showNotification(
//         error.response?.data?.message || 'Erreur lors de la mise à jour du statut',
//         'error'
//       );
//       console.error('Erreur updateStatus:', error);
//     }
//     handleMenuClose();
//   };

//   const handleDeleteScooter = async (scooter: Scooter) => {
//     if (window.confirm(`Voulez-vous vraiment supprimer la trottinette ${scooter.numero_serie} ?`)) {
//       try {
//         await fleetService.deleteScooter(scooter.id_trottinette);
//         showNotification('Trottinette supprimée avec succès', 'success');
//         await loadScooters();
//         await loadStats();
//       } catch (error: any) {
//         showNotification(
//           error.response?.data?.message || 'Erreur lors de la suppression',
//           'error'
//         );
//         console.error('Erreur delete:', error);
//       }
//     }
//     handleMenuClose();
//   };

//   const handleExportData = async (format: 'csv' | 'excel' = 'csv') => {
//     try {
//       const blob = await fleetService.exportFleetData(format);
//       const url = window.URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = `fleet_data.${format === 'csv' ? 'csv' : 'xlsx'}`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       window.URL.revokeObjectURL(url);
//       showNotification('Export réussi', 'success');
//     } catch (error) {
//       showNotification('Erreur lors de l\'export', 'error');
//       console.error('Erreur export:', error);
//     }
//   };

//   const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     if (event.target.files && event.target.files[0]) {
//       setSelectedFile(event.target.files[0]);
//     }
//   };

//   const handleImportScooters = async () => {
//     if (!selectedFile) {
//       showNotification('Veuillez sélectionner un fichier', 'warning');
//       return;
//     }

//     setUploading(true);
//     try {
//       const result = await fleetService.importScooters(selectedFile);
//       showNotification(
//         `${result.imported} trottinettes importées avec succès${
//           result.errors.length > 0 ? `, ${result.errors.length} erreurs` : ''
//         }`,
//         result.errors.length > 0 ? 'warning' : 'success'
//       );
//       if (result.errors.length > 0) {
//         console.error('Erreurs d\'import:', result.errors);
//       }
//       await loadScooters();
//       await loadStats();
//       setOpenImportDialog(false);
//       setSelectedFile(null);
//     } catch (error: any) {
//       showNotification(
//         error.response?.data?.message || 'Erreur lors de l\'import',
//         'error'
//       );
//       console.error('Erreur import:', error);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleUpdateBattery = async (scooter: Scooter, level: number) => {
//     try {
//       await fleetService.updateBatteryLevel(scooter.id_trottinette, level);
//       showNotification('Niveau de batterie mis à jour', 'success');
//       await loadScooters();
//     } catch (error: any) {
//       showNotification(
//         error.response?.data?.message || 'Erreur lors de la mise à jour de la batterie',
//         'error'
//       );
//       console.error('Erreur updateBattery:', error);
//     }
//     handleMenuClose();
//   };

//   const handleCloseSnackbar = () => {
//     setSnackbar({ ...snackbar, open: false });
//   };

//   // Fonctions utilitaires
//   const getStatusClass = (status: string): string => {
//     const classes: Record<string, string> = {
//       disponible: 'status-available',
//       en_location: 'status-rented',
//       maintenance: 'status-maintenance',
//       hors_service: 'status-out-of-service',
//     };
//     return classes[status] || 'status-unknown';
//   };

//   const getStatusLabel = (status: string): string => {
//     const labels: Record<string, string> = {
//       disponible: 'Disponible',
//       en_location: 'En location',
//       maintenance: 'En maintenance',
//       hors_service: 'Hors service',
//     };
//     return labels[status] || status;
//   };

//   const getBatteryColor = (level: number): string => {
//     if (level > 80) return '#4CAF50';
//     if (level > 40) return '#FF9800';
//     return '#F44336';
//   };

//   const getStatIcon = (key: string): React.ReactNode => {
//     const icons: Record<string, React.ReactNode> = {
//       total: <ElectricScooterIcon />,
//       disponible: <CheckCircleIcon />,
//       enLocation: <PlayCircleIcon />,
//       enMaintenance: <BuildIcon />,
//       horsService: <CancelIcon />,
//       tauxDisponibilite: <TrendingUpIcon />,
//     };
//     return icons[key] || null;
//   };

//   const getStatColor = (key: string): string => {
//     const colors: Record<string, string> = {
//       total: '#2196F3',
//       disponible: '#4CAF50',
//       enLocation: '#FF9800',
//       enMaintenance: '#F44336',
//       horsService: '#9E9E9E',
//       tauxDisponibilite: '#00BCD4',
//     };
//     return colors[key] || '#666';
//   };

//   const getStatLabel = (key: string): string => {
//     const labels: Record<string, string> = {
//       total: 'Total trottinettes',
//       disponible: 'Disponibles',
//       enLocation: 'En location',
//       enMaintenance: 'En maintenance',
//       horsService: 'Hors service',
//       tauxDisponibilite: 'Taux de disponibilité',
//     };
//     return labels[key] || key;
//   };

//   // Rendu
//   if (isLoading && dataSource.length === 0) {
//     return (
//       <Box className="fleet-container">
//         <Box className="loading-container">
//           <CircularProgress size={40} />
//           <Typography>Chargement de la flotte...</Typography>
//         </Box>
//       </Box>
//     );
//   }

//   if (hasError) {
//     return (
//       <Box className="fleet-container">
//         <Box className="error-container">
//           <ErrorIcon color="error" style={{ fontSize: 48 }} />
//           <Typography color="error">Erreur lors du chargement des données</Typography>
//           <Button variant="contained" color="primary" onClick={loadScooters}>
//             Réessayer
//           </Button>
//         </Box>
//       </Box>
//     );
//   }

//   return (
//     <Box className="fleet-container">
//       {/* En-tête avec actions */}
//       <Box className="page-header">
//         <Box className="header-left">
//           <Typography variant="h4" component="h1">
//             Gestion de la flotte
//           </Typography>
//           <Typography variant="body2" className="subtitle">
//             Supervisez et gérez l'ensemble de vos trottinettes électriques
//           </Typography>
//         </Box>
//         <Box className="header-actions">
//           <Button variant="outlined" onClick={() => handleExportData('csv')}>
//             <DownloadIcon />
//             Exporter CSV
//           </Button>
//           <Button variant="outlined" onClick={() => setOpenImportDialog(true)}>
//             <UploadIcon />
//             Importer
//           </Button>
//           <Button variant="contained" color="primary" onClick={handleAddScooter}>
//             <AddIcon />
//             Ajouter
//           </Button>
//         </Box>
//       </Box>

//       {/* Cartes de statistiques avec indicateur de chargement */}
//       <Box className="stats-grid">
//         {isStatsLoading ? (
//           <Box className="stats-loading">
//             <CircularProgress size={24} />
//           </Box>
//         ) : (
//           Object.entries(fleetStats).map(([key, value]) => (
//             <Card key={key} className="stat-card">
//               <Box
//                 className="stat-icon"
//                 style={{ backgroundColor: getStatColor(key) }}
//               >
//                 {getStatIcon(key)}
//               </Box>
//               <CardContent className="stat-content">
//                 <Typography variant="caption" className="stat-label">
//                   {getStatLabel(key)}
//                 </Typography>
//                 <Box className="stat-value">
//                   <Typography variant="h6" component="span">
//                     {typeof value === 'number' ? value : 'N/A'}
//                   </Typography>
//                   {key === 'tauxDisponibilite' && (
//                     <Typography component="span" className="stat-unit">
//                       %
//                     </Typography>
//                   )}
//                 </Box>
//               </CardContent>
//             </Card>
//           ))
//         )}
//       </Box>

//       {/* Barre de filtres */}
//       <Paper className="filters-bar">
//         <TextField
//           className="search-field"
//           variant="outlined"
//           placeholder="Rechercher par numéro de série ou ID"
//           onChange={(e) => handleSearchChange(e.target.value)}
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <SearchIcon color="action" />
//                 </InputAdornment>
//               ),
//             },
//           }}
//         />

//         <FormControl variant="outlined" className="status-filter">
//           <InputLabel>Filtrer par statut</InputLabel>
//           <Select
//             value={filters.status || 'all'}
//             onChange={(e) => handleStatusChange(e.target.value as string)}
//             label="Filtrer par statut"
//           >
//             <MenuItem value="all">Tous</MenuItem>
//             <MenuItem value="disponible">Disponible</MenuItem>
//             <MenuItem value="en_location">En location</MenuItem>
//             <MenuItem value="maintenance">En maintenance</MenuItem>
//             <MenuItem value="hors_service">Hors service</MenuItem>
//           </Select>
//         </FormControl>

//         <Button variant="outlined" onClick={loadScooters}>
//           <RefreshIcon />
//           Actualiser
//         </Button>
//       </Paper>

//       {/* Tableau */}
//       <TableContainer component={Paper} className="table-container">
//         <Table>
//           <TableHead>
//             <TableRow>
//               <TableCell sortDirection={orderBy === 'id_trottinette' ? order : false}>
//                 <TableSortLabel
//                   active={orderBy === 'id_trottinette'}
//                   direction={orderBy === 'id_trottinette' ? order : 'asc'}
//                   onClick={() => handleSortRequest('id_trottinette')}
//                 >
//                   ID
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell sortDirection={orderBy === 'numero_serie' ? order : false}>
//                 <TableSortLabel
//                   active={orderBy === 'numero_serie'}
//                   direction={orderBy === 'numero_serie' ? order : 'asc'}
//                   onClick={() => handleSortRequest('numero_serie')}
//                 >
//                   Numéro de série
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell>Position</TableCell>
//               <TableCell sortDirection={orderBy === 'niveau_batterie' ? order : false}>
//                 <TableSortLabel
//                   active={orderBy === 'niveau_batterie'}
//                   direction={orderBy === 'niveau_batterie' ? order : 'asc'}
//                   onClick={() => handleSortRequest('niveau_batterie')}
//                 >
//                   Batterie
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell sortDirection={orderBy === 'statut' ? order : false}>
//                 <TableSortLabel
//                   active={orderBy === 'statut'}
//                   direction={orderBy === 'statut' ? order : 'asc'}
//                   onClick={() => handleSortRequest('statut')}
//                 >
//                   Statut
//                 </TableSortLabel>
//               </TableCell>
//               <TableCell>Actions</TableCell>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {paginatedData.length === 0 ? (
//               <TableRow>
//                 <TableCell colSpan={6} align="center">
//                   <Typography variant="body1" sx={{ py: 4 }}>
//                     Aucune trottinette trouvée
//                   </Typography>
//                 </TableCell>
//               </TableRow>
//             ) : (
//               paginatedData.map((scooter) => (
//                 <TableRow key={scooter.id_trottinette}>
//                   <TableCell>{scooter.id_trottinette}</TableCell>
//                   <TableCell>{scooter.numero_serie}</TableCell>
//                   <TableCell>
//                     <Tooltip title="Voir sur la carte">
//                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                         <LocationIcon fontSize="small" color="action" />
//                         {scooter.latitude}, {scooter.longitude}
//                       </Box>
//                     </Tooltip>
//                   </TableCell>
//                   <TableCell>
//                     <Box className="battery-indicator">
//                       <Box className="battery-bar">
//                         <Box
//                           className="battery-level"
//                           style={{
//                             width: `${scooter.niveau_batterie}%`,
//                             backgroundColor: getBatteryColor(scooter.niveau_batterie),
//                           }}
//                         />
//                       </Box>
//                       <Typography variant="caption">
//                         {scooter.niveau_batterie}%
//                       </Typography>
//                     </Box>
//                   </TableCell>
//                   <TableCell>
//                     <Chip
//                       label={getStatusLabel(scooter.statut)}
//                       className={`status-badge ${getStatusClass(scooter.statut)}`}
//                       size="small"
//                     />
//                   </TableCell>
//                   <TableCell>
//                     <IconButton onClick={(e) => handleMenuOpen(e, scooter)}>
//                       <MoreVertIcon />
//                     </IconButton>
//                     <Menu
//                       anchorEl={anchorEl}
//                       open={Boolean(anchorEl && selectedScooter?.id_trottinette === scooter.id_trottinette)}
//                       onClose={handleMenuClose}
//                     >
//                       <MuiMenuItem onClick={() => handleViewDetails(scooter)}>
//                         <VisibilityIcon />
//                         Voir détails
//                       </MuiMenuItem>
//                       <MuiMenuItem onClick={() => handleViewDetails(scooter)}>
//                         <HistoryIcon />
//                         Historique
//                       </MuiMenuItem>
//                       {scooter.statut !== 'en_location' && (
//                         <MuiMenuItem
//                           onClick={() => handleUpdateStatus(scooter, 'maintenance')}
//                         >
//                           <BuildIcon />
//                           Mettre en maintenance
//                         </MuiMenuItem>
//                       )}
//                       {scooter.statut === 'maintenance' && (
//                         <MuiMenuItem
//                           onClick={() => handleUpdateStatus(scooter, 'disponible')}
//                         >
//                           <CheckCircleIcon />
//                           Remettre en service
//                         </MuiMenuItem>
//                       )}
//                       <MuiMenuItem>
//                         <BatteryChargingIcon />
//                         Mettre à jour batterie
//                       </MuiMenuItem>
//                       <Divider />
//                       <MuiMenuItem onClick={() => handleDeleteScooter(scooter)}>
//                         <DeleteIcon color="error" />
//                         Supprimer
//                       </MuiMenuItem>
//                     </Menu>
//                   </TableCell>
//                 </TableRow>
//               ))
//             )}
//           </TableBody>
//         </Table>
//         <TablePagination
//           rowsPerPageOptions={[5, 10, 25, 50]}
//           component="div"
//           count={totalCount || filteredData.length}
//           rowsPerPage={filters.limit || 10}
//           page={filters.page || 0}
//           onPageChange={handleChangePage}
//           onRowsPerPageChange={handleChangeRowsPerPage}
//           labelDisplayedRows={({ from, to, count }) =>
//             `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
//           }
//         />
//       </TableContainer>

//       {/* Dialog d'ajout */}
//       <AddScooterDialog
//         open={openAddDialog}
//         onClose={handleAddScooterClose}
//       />

//       {/* Dialog de détails */}
//       <ScooterDetailsDialog
//         open={openDetailsDialog}
//         scooter={selectedScooter}
//         onClose={() => {
//           setOpenDetailsDialog(false);
//           setSelectedScooter(null);
//         }}
//         onUpdate={loadScooters}
//       />

//       {/* Dialog d'import */}
//       <Dialog open={openImportDialog} onClose={() => setOpenImportDialog(false)}>
//         <DialogTitle>Importer des trottinettes</DialogTitle>
//         <DialogContent>
//           <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
//             <Typography variant="body2" color="textSecondary">
//               Téléchargez un fichier CSV ou Excel contenant les données des trottinettes.
//             </Typography>
//             <input
//               type="file"
//               accept=".csv,.xlsx,.xls"
//               onChange={handleFileUpload}
//               style={{ marginTop: 8 }}
//             />
//             {selectedFile && (
//               <Typography variant="body2">
//                 Fichier sélectionné : {selectedFile.name}
//               </Typography>
//             )}
//             {uploading && <LinearProgress />}
//           </Box>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpenImportDialog(false)}>Annuler</Button>
//           <Button
//             onClick={handleImportScooters}
//             variant="contained"
//             disabled={!selectedFile || uploading}
//           >
//             {uploading ? 'Import en cours...' : 'Importer'}
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Snackbar de notification */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={snackbar.severity === 'error' ? 6000 : 4000}
//         onClose={handleCloseSnackbar}
//         anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
//       >
//         <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Box>
//   );
// };

// export default Fleet;


// src/components/Fleet/Fleet.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  IconButton,
  Menu,
  MenuItem as MuiMenuItem,
  Divider,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  Typography,
  Box,
  Snackbar,
  Alert,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Tooltip,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Build as BuildIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  Error as ErrorIcon,
  ElectricScooter as ElectricScooterIcon,
  TrendingUp as TrendingUpIcon,
  Cancel as CancelIcon,
  PlayCircle as PlayCircleIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  History as HistoryIcon,
  BatteryChargingFull as BatteryChargingIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { debounce } from 'lodash';
import { FleetService } from '../../core/services/fleet';
import { Scooter, FleetStats, ScooterFilters, ScootersResponse } from '../../core/models/scooter.model';
import AddScooterDialog from '../Scooter/AddScooterDialog';
import ScooterDetailsDialog from '../Scooter/ScooterDetailsDialog';
import './Fleet.scss';

const Fleet: React.FC = () => {
  // États
  const fleetService = new FleetService();
  const [dataSource, setDataSource] = useState<Scooter[]>([]);
  const [fleetStats, setFleetStats] = useState<FleetStats>({
    total: 0,
    disponible: 0,
    enLocation: 0,
    enMaintenance: 0,
    horsService: 0,
    tauxDisponibilite: 0,
  });
  const [filters, setFilters] = useState<ScooterFilters>({
    search: '',
    status: 'all',
    page: 0,
    limit: 10,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isStatsLoading, setIsStatsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [orderBy, setOrderBy] = useState<keyof Scooter>('id_trottinette');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedScooter, setSelectedScooter] = useState<Scooter | null>(null);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [openImportDialog, setOpenImportDialog] = useState(false);

  // Chargement des données
  const loadScooters = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const response: ScootersResponse = await fleetService.getAllScooters({
        ...filters,
        status: filters.status === 'all' ? undefined : filters.status,
        page: filters.page ? filters.page + 1 : 1,
      });
      
      // Si la réponse est paginée
      if (Array.isArray(response)) {
        setDataSource(response);
        // setTotalCount(response.length);
        setFleetStats((prevStats) => ({
          ...prevStats,
          total: response.length,
        }));
      // } else if (response.data) {
      //   setDataSource(response.data);
      //   setTotalCount(response.total || response.data.length);
      } else {
        setDataSource(response.data);
        setTotalCount(response.total || response.data.length);
      }
      
      setIsLoading(false);
    } catch (error) {
      setHasError(true);
      setIsLoading(false);
      showNotification('Erreur lors du chargement de la flotte', 'error');
      console.error('Erreur loadScooters:', error);
    }
  }, [filters]);

  const loadStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const stats = await fleetService.getFleetStats();
      setFleetStats(stats);
    } catch (error) {
      console.error('Erreur loadStats:', error);
    } finally {
      setIsStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScooters();
    loadStats();
  }, [loadScooters, loadStats]);

  // Filtrage et tri côté client (si l'API ne le fait pas)
  const filteredData = useMemo(() => {
    let filtered = [...dataSource];
    
    // Filtre de recherche côté client (si l'API ne le fait pas)
    if (filters.search && filters.search.length > 0) {
      const term = filters.search.toLowerCase().trim();
      filtered = filtered.filter(
        (scooter) =>
          scooter.numero_serie.toLowerCase().includes(term) ||
          scooter.id_trottinette.toString().includes(term)
      );
    }
    
    // Filtre de statut côté client
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter((scooter) => scooter.statut === filters.status);
    }
    
    // Tri
    if (orderBy) {
      filtered.sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return order === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return order === 'asc' ? aValue - bValue : bValue - aValue;
        }
        if (aValue instanceof Date && bValue instanceof Date) {
          return order === 'asc' 
            ? aValue.getTime() - bValue.getTime()
            : bValue.getTime() - aValue.getTime();
        }
        return 0;
      });
    }
    
    return filtered;
  }, [dataSource, filters.search, filters.status, orderBy, order]);

  // Pagination
  const paginatedData = useMemo(() => {
    const start = (filters.page || 0) * (filters.limit || 10);
    return filteredData.slice(start, start + (filters.limit || 10));
  }, [filteredData, filters.page, filters.limit]);

  // Gestionnaires d'événements
  const showNotification = (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setFilters(prev => ({ ...prev, search: value, page: 0 }));
    }, 300),
    []
  );

  const handleStatusChange = (status: string) => {
    setFilters(prev => ({ ...prev, status, page: 0 }));
  };

  const handleSortRequest = (property: keyof Scooter) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, limit: parseInt(event.target.value, 10), page: 0 }));
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, scooter: Scooter) => {
    setAnchorEl(event.currentTarget);
    setSelectedScooter(scooter);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleAddScooter = () => {
    setOpenAddDialog(true);
  };

  const handleAddScooterClose = async (refresh: boolean) => {
    setOpenAddDialog(false);
    if (refresh) {
      await loadScooters();
      await loadStats();
      showNotification('Trottinette ajoutée avec succès', 'success');
    }
  };

  const handleViewDetails = (scooter: Scooter) => {
    setSelectedScooter(scooter);
    setOpenDetailsDialog(true);
    handleMenuClose();
  };

  const handleUpdateStatus = async (scooter: Scooter, newStatus: string) => {
    try {
      await fleetService.updateScooterStatus(scooter.id_trottinette, newStatus);
      showNotification('Statut mis à jour avec succès', 'success');
      await loadScooters();
      await loadStats();
    } catch (error: any) {
      showNotification(
        error.response?.data?.message || 'Erreur lors de la mise à jour du statut',
        'error'
      );
      console.error('Erreur updateStatus:', error);
    }
    handleMenuClose();
  };

  const handleDeleteScooter = async (scooter: Scooter) => {
    if (window.confirm(`Voulez-vous vraiment supprimer la trottinette ${scooter.numero_serie} ?`)) {
      try {
        await fleetService.deleteScooter(scooter.id_trottinette);
        showNotification('Trottinette supprimée avec succès', 'success');
        await loadScooters();
        await loadStats();
      } catch (error: any) {
        showNotification(
          error.response?.data?.message || 'Erreur lors de la suppression',
          'error'
        );
        console.error('Erreur delete:', error);
      }
    }
    handleMenuClose();
  };

  const handleExportData = async () => {
    try {
      const blob = await fleetService.exportFleetData();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'fleet_data.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showNotification('Export réussi', 'success');
    } catch (error) {
      showNotification('Erreur lors de l\'export', 'error');
      console.error('Erreur export:', error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleImportScooters = async () => {
    if (!selectedFile) {
      showNotification('Veuillez sélectionner un fichier', 'warning');
      return;
    }

    setUploading(true);
    try {
      const result = await fleetService.importScooters(selectedFile);
      showNotification(
        `${result.imported} trottinettes importées avec succès${
          result.errors.length > 0 ? `, ${result.errors.length} erreurs` : ''
        }`,
        result.errors.length > 0 ? 'warning' : 'success'
      );
      if (result.errors.length > 0) {
        console.error('Erreurs d\'import:', result.errors);
      }
      await loadScooters();
      await loadStats();
      setOpenImportDialog(false);
      setSelectedFile(null);
    } catch (error: any) {
      showNotification(
        error.response?.data?.message || 'Erreur lors de l\'import',
        'error'
      );
      console.error('Erreur import:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateBattery = async (scooter: Scooter, level: number) => {
    try {
      await fleetService.updateBatteryLevel(scooter.id_trottinette, level);
      showNotification('Niveau de batterie mis à jour', 'success');
      await loadScooters();
    } catch (error: any) {
      showNotification(
        error.response?.data?.message || 'Erreur lors de la mise à jour de la batterie',
        'error'
      );
      console.error('Erreur updateBattery:', error);
    }
    handleMenuClose();
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Fonctions utilitaires
  const getStatusClass = (status: string): string => {
    const classes: Record<string, string> = {
      disponible: 'status-available',
      en_location: 'status-rented',
      maintenance: 'status-maintenance',
      hors_service: 'status-out-of-service',
    };
    return classes[status] || 'status-unknown';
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

  const getStatIcon = (key: string): React.ReactNode => {
    const icons: Record<string, React.ReactNode> = {
      total: <ElectricScooterIcon />,
      disponible: <CheckCircleIcon />,
      enLocation: <PlayCircleIcon />,
      enMaintenance: <BuildIcon />,
      horsService: <CancelIcon />,
      tauxDisponibilite: <TrendingUpIcon />,
    };
    return icons[key] || null;
  };

  const getStatColor = (key: string): string => {
    const colors: Record<string, string> = {
      total: '#2196F3',
      disponible: '#4CAF50',
      enLocation: '#FF9800',
      enMaintenance: '#F44336',
      horsService: '#9E9E9E',
      tauxDisponibilite: '#00BCD4',
    };
    return colors[key] || '#666';
  };

  const getStatLabel = (key: string): string => {
    const labels: Record<string, string> = {
      total: 'Total trottinettes',
      disponible: 'Disponibles',
      enLocation: 'En location',
      enMaintenance: 'En maintenance',
      horsService: 'Hors service',
      tauxDisponibilite: 'Taux de disponibilité',
    };
    return labels[key] || key;
  };

  // Rendu
  if (isLoading && dataSource.length === 0) {
    return (
      <Box className="fleet-container">
        <Box className="loading-container">
          <CircularProgress size={40} />
          <Typography>Chargement de la flotte...</Typography>
        </Box>
      </Box>
    );
  }

  if (hasError) {
    return (
      <Box className="fleet-container">
        <Box className="error-container">
          <ErrorIcon color="error" style={{ fontSize: 48 }} />
          <Typography color="error">Erreur lors du chargement des données</Typography>
          <Button variant="contained" color="primary" onClick={loadScooters}>
            Réessayer
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="fleet-container">
      {/* En-tête avec actions */}
      <Box className="page-header">
        <Box className="header-left">
          <Typography variant="h4" component="h1">
            Gestion de la flotte
          </Typography>
          <Typography variant="body2" className="subtitle">
            Supervisez et gérez l'ensemble de vos trottinettes électriques
          </Typography>
        </Box>
        <Box className="header-actions">
          <Button variant="outlined" onClick={() => handleExportData()}>
            <DownloadIcon />
            Exporter CSV
          </Button>
          <Button variant="outlined" onClick={() => setOpenImportDialog(true)}>
            <UploadIcon />
            Importer
          </Button>
          <Button variant="contained" color="primary" onClick={handleAddScooter}>
            <AddIcon />
            Ajouter
          </Button>
        </Box>
      </Box>

      {/* Cartes de statistiques avec indicateur de chargement */}
      <Box className="stats-grid">
        {isStatsLoading ? (
          <Box className="stats-loading">
            <CircularProgress size={24} />
          </Box>
        ) : (
          Object.entries(fleetStats).map(([key, value]) => (
            <Card key={key} className="stat-card">
              <Box
                className="stat-icon"
                style={{ backgroundColor: getStatColor(key) }}
              >
                {getStatIcon(key)}
              </Box>
              <CardContent className="stat-content">
                <Typography variant="caption" className="stat-label">
                  {getStatLabel(key)}
                </Typography>
                <Box className="stat-value">
                  <Typography variant="h6" component="span">
                    {typeof value === 'number' ? value : 'N/A'}
                  </Typography>
                  {key === 'tauxDisponibilite' && (
                    <Typography component="span" className="stat-unit">
                      %
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))
        )}
      </Box>

      {/* Barre de filtres */}
      <Paper className="filters-bar">
        <TextField
          className="search-field"
          variant="outlined"
          placeholder="Rechercher par numéro de série ou ID"
          onChange={(e) => handleSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />

        <FormControl variant="outlined" className="status-filter">
          <InputLabel>Filtrer par statut</InputLabel>
          <Select
            value={filters.status || 'all'}
            onChange={(e) => handleStatusChange(e.target.value as string)}
            label="Filtrer par statut"
          >
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="disponible">Disponible</MenuItem>
            <MenuItem value="en_location">En location</MenuItem>
            <MenuItem value="maintenance">En maintenance</MenuItem>
            <MenuItem value="hors_service">Hors service</MenuItem>
          </Select>
        </FormControl>

        <Button variant="outlined" onClick={loadScooters}>
          <RefreshIcon />
          Actualiser
        </Button>
      </Paper>

      {/* Tableau */}
      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sortDirection={orderBy === 'id_trottinette' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'id_trottinette'}
                  direction={orderBy === 'id_trottinette' ? order : 'asc'}
                  onClick={() => handleSortRequest('id_trottinette')}
                >
                  ID
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === 'numero_serie' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'numero_serie'}
                  direction={orderBy === 'numero_serie' ? order : 'asc'}
                  onClick={() => handleSortRequest('numero_serie')}
                >
                  Numéro de série
                </TableSortLabel>
              </TableCell>
              <TableCell>Position</TableCell>
              <TableCell sortDirection={orderBy === 'niveau_batterie' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'niveau_batterie'}
                  direction={orderBy === 'niveau_batterie' ? order : 'asc'}
                  onClick={() => handleSortRequest('niveau_batterie')}
                >
                  Batterie
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === 'statut' ? order : false}>
                <TableSortLabel
                  active={orderBy === 'statut'}
                  direction={orderBy === 'statut' ? order : 'asc'}
                  onClick={() => handleSortRequest('statut')}
                >
                  Statut
                </TableSortLabel>
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body1" sx={{ py: 4 }}>
                    Aucune trottinette trouvée
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((scooter) => (
                <TableRow key={scooter.id_trottinette}>
                  <TableCell>{scooter.id_trottinette}</TableCell>
                  <TableCell>{scooter.numero_serie}</TableCell>
                  <TableCell>
                    <Tooltip title="Voir sur la carte">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationIcon fontSize="small" color="action" />
                        {scooter.latitude}, {scooter.longitude}
                      </Box>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Box className="battery-indicator">
                      <Box className="battery-bar">
                        <Box
                          className="battery-level"
                          style={{
                            width: `${scooter.niveau_batterie}%`,
                            backgroundColor: getBatteryColor(scooter.niveau_batterie),
                          }}
                        />
                      </Box>
                      <Typography variant="caption">
                        {scooter.niveau_batterie}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(scooter.statut)}
                      className={`status-badge ${getStatusClass(scooter.statut)}`}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={(e) => handleMenuOpen(e, scooter)}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl && selectedScooter?.id_trottinette === scooter.id_trottinette)}
                      onClose={handleMenuClose}
                    >
                      <MuiMenuItem onClick={() => handleViewDetails(scooter)}>
                        <VisibilityIcon />
                        Voir détails
                      </MuiMenuItem>
                      <MuiMenuItem onClick={() => handleViewDetails(scooter)}>
                        <HistoryIcon />
                        Historique
                      </MuiMenuItem>
                      {scooter.statut !== 'en_location' && (
                        <MuiMenuItem
                          onClick={() => handleUpdateStatus(scooter, 'maintenance')}
                        >
                          <BuildIcon />
                          Mettre en maintenance
                        </MuiMenuItem>
                      )}
                      {scooter.statut === 'maintenance' && (
                        <MuiMenuItem
                          onClick={() => handleUpdateStatus(scooter, 'disponible')}
                        >
                          <CheckCircleIcon />
                          Remettre en service
                        </MuiMenuItem>
                      )}
                      <MuiMenuItem>
                        <BatteryChargingIcon />
                        Mettre à jour batterie
                      </MuiMenuItem>
                      <Divider />
                      <MuiMenuItem onClick={() => handleDeleteScooter(scooter)}>
                        <DeleteIcon color="error" />
                        Supprimer
                      </MuiMenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalCount || filteredData.length}
          rowsPerPage={filters.limit || 10}
          page={filters.page || 0}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
          }
        />
      </TableContainer>

      {/* Dialog d'ajout */}
      <AddScooterDialog
        open={openAddDialog}
        onClose={handleAddScooterClose}
      />

      {/* Dialog de détails */}
      <ScooterDetailsDialog
        open={openDetailsDialog}
        scooter={selectedScooter}
        onClose={() => {
          setOpenDetailsDialog(false);
          setSelectedScooter(null);
        }}
        onUpdate={loadScooters}
      />

      {/* Dialog d'import */}
      <Dialog open={openImportDialog} onClose={() => setOpenImportDialog(false)}>
        <DialogTitle>Importer des trottinettes</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Typography variant="body2" color="textSecondary">
              Téléchargez un fichier CSV ou Excel contenant les données des trottinettes.
            </Typography>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              style={{ marginTop: 8 }}
            />
            {selectedFile && (
              <Typography variant="body2">
                Fichier sélectionné : {selectedFile.name}
              </Typography>
            )}
            {uploading && <LinearProgress />}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImportDialog(false)}>Annuler</Button>
          <Button
            onClick={handleImportScooters}
            variant="contained"
            disabled={!selectedFile || uploading}
          >
            {uploading ? 'Import en cours...' : 'Importer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar de notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={snackbar.severity === 'error' ? 6000 : 4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Fleet;