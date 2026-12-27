import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import useClickOutside from "../../hooks/useClickOutside";

interface Notification {
  id: string;
  message: string;
  date: string | null;
}

const lireVues = (): string[] =>
  JSON.parse(localStorage.getItem("notificationsVues") || "[]");

const Notifications: React.FC = () => {
  const [liste, setListe] = useState<Notification[]>([]);
  const [vues, setVues] = useState<string[]>(lireVues);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const charger = () =>
      axiosInstance
        .get<Notification[]>("/notifications")
        .then(({ data }) => setListe(data))
        .catch(() => {});
    charger();
    const timer = setInterval(charger, 15000);
    return () => clearInterval(timer);
  }, []);

  const nonLues = liste.filter((n) => !vues.includes(n.id)).length;

  // À la fermeture, tout ce qui était affiché devient lu
  const fermer = () => {
    const ids = liste.map((n) => n.id);
    localStorage.setItem("notificationsVues", JSON.stringify(ids));
    setVues(ids);
    setOuvert(false);
  };
  const basculer = () => (ouvert ? fermer() : setOuvert(true));
  const ref = useClickOutside(ouvert, fermer);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="notification-btn" aria-label="Notifications" onClick={basculer}>
        <span className="notification-icon">🔔</span>
        {nonLues > 0 && <span className="notification-badge">{nonLues}</span>}
      </button>
      {ouvert && (
        <div className="user-dropdown" style={{ width: 300, maxHeight: 360, overflowY: "auto" }}>
          {liste.length === 0 && <div className="dropdown-item">Aucune notification</div>}
          {liste.map((n) => (
            <div
              key={n.id}
              className="dropdown-item"
              style={{ display: "block", fontWeight: vues.includes(n.id) ? 400 : 700 }}
            >
              {n.message}
              {n.date && (
                <div style={{ fontSize: 11, color: "#888" }}>
                  {new Date(n.date).toLocaleString("fr-FR")}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;