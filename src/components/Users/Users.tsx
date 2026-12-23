import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Select,
  InputAdornment,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Chip,
  Button,
  Tooltip,
  Snackbar,
  Alert,
  CircularProgress,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

import userApi, { User } from '../../api/userApi'; // adaptez le chemin à votre projet
import UserFormDialog from './UserFormDialog'; // adaptez le chemin à votre projet

type RoleFilter = 'all' | 'client' | 'administrateur';
type StatusFilter = 'all' | 'actif' | 'inactif';

interface UserStats {
  total: number;
  clients: number;
  administrateurs: number;
  actifs: number;
  inactifs: number;
}

const ROLE_COLORS: Record<string, string> = {
  administrateur: '#F44336',
  client: '#2196F3',
};

const ROLE_LABELS: Record<string, string> = {
  administrateur: 'Administrateur',
  client: 'Client',
};

const STAT_ICONS: Record<keyof UserStats, React.ReactNode> = {
  total: <PeopleIcon />,
  clients: <PersonIcon />,
  administrateurs: <AdminPanelSettingsIcon />,
  actifs: <CheckCircleIcon />,
  inactifs: <CancelIcon />,
};

const STAT_COLORS: Record<keyof UserStats, string> = {
  total: '#1a237e',
  clients: '#2196F3',
  administrateurs: '#F44336',
  actifs: '#4CAF50',
  inactifs: '#FF9800',
};

const STAT_LABELS: Record<keyof UserStats, string> = {
  total: 'Total utilisateurs',
  clients: 'Clients',
  administrateurs: 'Administrateurs',
  actifs: 'Actifs',
  inactifs: 'Inactifs',
};

export default function UsersPage() {
  // Données
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Filtres
  const [searchInput, setSearchInput] = useState('');
  const [searchValue, setSearchValue] = useState(''); // valeur débouncée
  const [selectedRole, setSelectedRole] = useState<RoleFilter>('all');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialogue formulaire
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Snackbar (équivalent MatSnackBar)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce de la recherche (équivalent debounceTime(300) + distinctUntilChanged)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchValue(searchInput.trim().toLowerCase());
      setPage(0);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchInput]);

  const loadUsers = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const data = await userApi.getAllUsers();
      setUsers(data);
    } catch (error) {
      setHasError(true);
      setSnackbar({ open: true, message: 'Erreur lors du chargement des utilisateurs', severity: 'error' });
      console.error('Erreur loadUsers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Filtrage (équivalent filterPredicate)
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const searchMatch =
        searchValue === '' ||
        u.nom?.toLowerCase().includes(searchValue) ||
        u.prenom?.toLowerCase().includes(searchValue) ||
        u.email?.toLowerCase().includes(searchValue) ||
        u.telephone?.includes(searchValue);

      if (!searchMatch) return false;
      if (selectedRole !== 'all' && u.role !== selectedRole) return false;
      if (selectedStatus === 'actif' && u.actif === false) return false;
      if (selectedStatus === 'inactif' && u.actif !== false) return false;

      return true;
    });
  }, [users, searchValue, selectedRole, selectedStatus]);

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, page, rowsPerPage]);

  // Statistiques (équivalent updateUserStats)
  const userStats: UserStats = useMemo(
    () => ({
      total: users.length,
      clients: users.filter((u) => u.role === 'client').length,
      administrateurs: users.filter((u) => u.role === 'administrateur').length,
      actifs: users.filter((u) => u.actif !== false).length,
      inactifs: users.filter((u) => u.actif === false).length,
    }),
    [users],
  );

  const handleRoleChange = (role: RoleFilter) => {
    setSelectedRole(role);
    setPage(0);
  };

  const handleStatusChange = (status: StatusFilter) => {
    setSelectedStatus(status);
    setPage(0);
  };

  const refreshData = () => {
    loadUsers();
  };

  const openAddUserDialog = () => {
    setEditingUser(null);
    setDialogOpen(true);
  };

  const openEditUserDialog = (user: User) => {
    setEditingUser(user);
    setDialogOpen(true);
  };

  const handleDialogClose = (result?: boolean) => {
    setDialogOpen(false);
    setEditingUser(null);
    if (result) {
      loadUsers();
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer l'utilisateur ${user.nom} ${user.prenom} ?`)) {
      return;
    }
    try {
      await userApi.deleteUser(user.id!);
      setSnackbar({ open: true, message: 'Utilisateur supprimé avec succès', severity: 'success' });
      loadUsers();
    } catch (error) {
      setSnackbar({ open: true, message: 'Erreur lors de la suppression', severity: 'error' });
      console.error('Erreur delete:', error);
    }
  };

  const handleToggleUserStatus = async (user: User) => {
    const newStatus = !user.actif;
    try {
      if (newStatus) {
        await userApi.activateUser(user.id!);
      } else {
        await userApi.deactivateUser(user.id!);
      }
      setSnackbar({
        open: true,
        message: `Utilisateur ${newStatus ? 'activé' : 'désactivé'} avec succès`,
        severity: 'success',
      });
      loadUsers();
    } catch (error) {
      setSnackbar({ open: true, message: 'Erreur lors de la mise à jour', severity: 'error' });
      console.error('Erreur toggle:', error);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Cartes de statistiques */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {(Object.keys(userStats) as (keyof UserStats)[]).map((key) => (
          <Grid key={key} size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ color: STAT_COLORS[key] }}>{STAT_ICONS[key]}</Box>
                <Box>
                  <Typography variant="h5">{userStats[key]}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {STAT_LABELS[key]}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Barre d'outils : recherche, filtres, actions */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Rechercher..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ minWidth: 220 }}
        />

        <Select
          size="small"
          value={selectedRole}
          onChange={(e) => handleRoleChange(e.target.value as RoleFilter)}
        >
          <MenuItem value="all">Tous les rôles</MenuItem>
          <MenuItem value="client">Client</MenuItem>
          <MenuItem value="administrateur">Administrateur</MenuItem>
        </Select>

        <Select
          size="small"
          value={selectedStatus}
          onChange={(e) => handleStatusChange(e.target.value as StatusFilter)}
        >
          <MenuItem value="all">Tous les statuts</MenuItem>
          <MenuItem value="actif">Actif</MenuItem>
          <MenuItem value="inactif">Inactif</MenuItem>
        </Select>

        <Box sx={{ flexGrow: 1 }} />

        <Tooltip title="Actualiser">
          <IconButton onClick={refreshData} disabled={isLoading}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>

        <Button variant="contained" startIcon={<AddIcon />} onClick={openAddUserDialog}>
          Ajouter un utilisateur
        </Button>
      </Box>

      {/* Tableau */}
      <TableContainer component={Paper}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : hasError ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="error">Erreur lors du chargement des utilisateurs</Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Nom</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Téléphone</TableCell>
                  <TableCell>Rôle</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedUsers.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.id}</TableCell>
                    <TableCell>
                      {user.nom} {user.prenom}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.telephone}</TableCell>
                    <TableCell>
                      <Chip
                        label={ROLE_LABELS[user.role || ''] || user.role || '—'}
                        size="small"
                        sx={{ bgcolor: ROLE_COLORS[user.role || ''] || '#666', color: '#fff' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.actif !== false ? 'Actif' : 'Inactif'}
                        size="small"
                        onClick={() => handleToggleUserStatus(user)}
                        sx={{
                          bgcolor: user.actif !== false ? '#4CAF50' : '#F44336',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Modifier">
                        <IconButton size="small" onClick={() => openEditUserDialog(user)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton size="small" onClick={() => handleDeleteUser(user)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Aucun utilisateur trouvé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <TablePagination
              component="div"
              count={filteredUsers.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25, 50]}
              labelRowsPerPage="Lignes par page"
            />
          </>
        )}
      </TableContainer>

      {/* Dialogue d'ajout/édition */}
      {dialogOpen && <UserFormDialog user={editingUser} onClose={handleDialogClose} />}

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}