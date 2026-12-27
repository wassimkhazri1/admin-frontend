import React, { useEffect, useState } from "react";
import { Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";

const vide = { nom: "", prenom: "", email: "", telephone: "" };
const motsVides = { oldPassword: "", newPassword: "", confirm: "" };

const Profile: React.FC = () => {
  const { checkAuth } = useAuth();
  const [form, setForm] = useState(vide);
  const [mdp, setMdp] = useState(motsVides);

  useEffect(() => {
    axiosInstance
      .get("/auth/profile")
      .then(({ data: { nom, prenom, email, telephone } }) =>
        setForm({ nom, prenom, email, telephone }),
      )
      .catch(() => {}); // l'intercepteur affiche déjà l'erreur
  }, []);

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await axiosInstance.put("/users/profile", form);
      const ancien = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...ancien, ...data }));
      toast.success("Profil mis à jour");
      await checkAuth(); // actualise le nom dans la barre du haut
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Échec de la mise à jour");
    }
  };

  const changerMotDePasse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mdp.newPassword !== mdp.confirm) {
      toast.error("Les deux mots de passe sont différents");
      return;
    }
    try {
      await axiosInstance.post("/users/change-password", mdp);
      setMdp(motsVides);
      toast.success("Mot de passe modifié");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Échec de la modification");
    }
  };

  const champ = (name: keyof typeof vide, label: string) => (
    <TextField
      label={label}
      value={form[name]}
      required
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
    />
  );

  const secret = (name: keyof typeof motsVides, label: string) => (
    <TextField
      type="password"
      label={label}
      value={mdp[name]}
      required
      onChange={(e) => setMdp({ ...mdp, [name]: e.target.value })}
    />
  );

  return (
    <Box sx={{ p: 3, maxWidth: 520 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Mon profil</Typography>
      <Paper component="form" onSubmit={enregistrer} sx={{ p: 3, mb: 3 }}>
        <Stack spacing={2}>
          {champ("prenom", "Prénom")}
          {champ("nom", "Nom")}
          {champ("email", "Email")}
          {champ("telephone", "Téléphone (8 chiffres)")}
          <Button type="submit" variant="contained">Enregistrer</Button>
        </Stack>
      </Paper>
      <Paper component="form" onSubmit={changerMotDePasse} sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Mot de passe</Typography>
          {secret("oldPassword", "Ancien mot de passe")}
          {secret("newPassword", "Nouveau mot de passe")}
          {secret("confirm", "Confirmer")}
          <Button type="submit" variant="outlined">Changer</Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default Profile;