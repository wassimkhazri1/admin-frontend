import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
  IconButton,
  InputAdornment,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import userApi, { User } from '../../api/userApi'; // adaptez le chemin à votre projet

interface UserFormDialogProps {
  user: User | null; // null = création, rempli = édition
  onClose: (result?: boolean) => void;
}

interface FormValues {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: 'client' | 'administrateur';
  mot_de_passe: string;
}

interface FormErrors {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  role?: string;
  mot_de_passe?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEPHONE_REGEX = /^[0-9]{8}$/;

export default function UserFormDialog({ user, onClose }: UserFormDialogProps) {
  const isEditing = !!user;

  const [values, setValues] = useState<FormValues>({
    nom: user?.nom ?? '',
    prenom: user?.prenom ?? '',
    email: user?.email ?? '',
    telephone: user?.telephone ?? '',
    role: (user?.role as 'client' | 'administrateur') ?? 'client',
    mot_de_passe: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [hidePassword, setHidePassword] = useState(true);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Réinitialise le formulaire si l'utilisateur édité change
  useEffect(() => {
    setValues({
      nom: user?.nom ?? '',
      prenom: user?.prenom ?? '',
      email: user?.email ?? '',
      telephone: user?.telephone ?? '',
      role: (user?.role as 'client' | 'administrateur') ?? 'client',
      mot_de_passe: '',
    });
    setErrors({});
  }, [user]);

  const handleChange = (field: keyof FormValues) => (
    e: React.ChangeEvent<HTMLInputElement | { value: unknown }>,
  ) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value as string }));
  };

  // Équivalent des Validators Angular (required, minLength, email, pattern)
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!values.nom || values.nom.trim().length < 2) {
      newErrors.nom = 'Le nom doit contenir au moins 2 caractères';
    }
    if (!values.prenom || values.prenom.trim().length < 2) {
      newErrors.prenom = 'Le prénom doit contenir au moins 2 caractères';
    }
    if (!values.email || !EMAIL_REGEX.test(values.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!values.telephone || !TELEPHONE_REGEX.test(values.telephone)) {
      newErrors.telephone = 'Le téléphone doit contenir 8 chiffres';
    }
    if (!values.role) {
      newErrors.role = 'Le rôle est requis';
    }
    if (!isEditing && (!values.mot_de_passe || values.mot_de_passe.length < 6)) {
      newErrors.mot_de_passe = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      setSnackbar({ open: true, message: 'Veuillez remplir tous les champs correctement', severity: 'error' });
      return;
    }

    setIsLoading(true);

    // Ne pas envoyer un mot de passe vide lors d'une édition
    const payload: Partial<FormValues> = { ...values };
    if (isEditing && !payload.mot_de_passe) {
      delete payload.mot_de_passe;
    }

    try {
      if (isEditing && user?.id) {
        await userApi.updateUser(user.id, payload);
        setSnackbar({ open: true, message: 'Utilisateur modifié avec succès', severity: 'success' });
      } else {
        await userApi.createUser(payload as Partial<User>);
        setSnackbar({ open: true, message: 'Utilisateur ajouté avec succès', severity: 'success' });
      }
      setIsLoading(false);
      onClose(true);
    } catch (error) {
      setIsLoading(false);
      setSnackbar({
        open: true,
        message: isEditing ? 'Erreur lors de la modification' : "Erreur lors de l'ajout",
        severity: 'error',
      });
      console.error(isEditing ? 'Erreur update:' : 'Erreur create:', error);
    }
  };

  const handleCancel = () => {
    onClose(false);
  };

  // MUI v9 a retiré disableEscapeKeyDown ; on filtre la raison à la place
  const handleDialogClose = (_event: object, reason: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') return; // équivalent de disableClose côté clic backdrop
    handleCancel();
  };

  return (
    <>
      <Dialog open onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? "Modifier l'utilisateur" : 'Ajouter un utilisateur'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Nom"
            value={values.nom}
            onChange={handleChange('nom')}
            error={!!errors.nom}
            helperText={errors.nom}
            fullWidth
            required
          />
          <TextField
            label="Prénom"
            value={values.prenom}
            onChange={handleChange('prenom')}
            error={!!errors.prenom}
            helperText={errors.prenom}
            fullWidth
            required
          />
          <TextField
            label="Email"
            type="email"
            value={values.email}
            onChange={handleChange('email')}
            error={!!errors.email}
            helperText={errors.email}
            fullWidth
            required
          />
          <TextField
            label="Téléphone"
            value={values.telephone}
            onChange={handleChange('telephone')}
            error={!!errors.telephone}
            helperText={errors.telephone}
            fullWidth
            required
          />
          <TextField
            select
            label="Rôle"
            value={values.role}
            onChange={handleChange('role')}
            error={!!errors.role}
            helperText={errors.role}
            fullWidth
            required
          >
            <MenuItem value="client">Client</MenuItem>
            <MenuItem value="administrateur">Administrateur</MenuItem>
          </TextField>
          <TextField
            label="Mot de passe"
            type={hidePassword ? 'password' : 'text'}
            value={values.mot_de_passe}
            onChange={handleChange('mot_de_passe')}
            error={!!errors.mot_de_passe}
            helperText={
              errors.mot_de_passe || (isEditing ? 'Laisser vide pour ne pas changer le mot de passe' : '')
            }
            fullWidth
            required={!isEditing}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setHidePassword((h) => !h)} edge="end">
                      {hidePassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} disabled={isLoading}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} variant="contained" disabled={isLoading}>
            {isLoading ? <CircularProgress size={20} /> : isEditing ? 'Modifier' : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>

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
    </>
  );
}