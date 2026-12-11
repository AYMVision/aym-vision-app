// src/settings/useMasterDevice.ts
// Ist dieses Gerät/Profil das Master-Gerät (darf Codes verwalten)?
// Nutzt den gespeicherten Befund und prüft beim Öffnen frisch beim Server.

import { useEffect, useState } from 'react';
import { checkAdminAccess, getAdminVerified } from './adminCheck';

export type MasterStatus = 'checking' | 'yes' | 'no';

export function useMasterDevice(): MasterStatus {
  const [status, setStatus] = useState<MasterStatus>(() => (getAdminVerified() ? 'yes' : 'checking'));

  useEffect(() => {
    let alive = true;
    checkAdminAccess()
      .then((ok) => { if (alive) setStatus(ok ? 'yes' : 'no'); })
      .catch(() => { if (alive) setStatus(getAdminVerified() ? 'yes' : 'no'); });
    return () => { alive = false; };
  }, []);

  return status;
}
