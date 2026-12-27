import { useEffect, useRef } from "react";

// Appelle fermer() au clic en dehors de l'élément, ou avec la touche Échap
export default function useClickOutside(ouvert: boolean, fermer: () => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) fermer();
    };
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
    };
    // "capture" : fonctionne même si un composant bloque la propagation
    document.addEventListener("mousedown", clic, true);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("mousedown", clic, true);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert, fermer]);

  return ref;
}
