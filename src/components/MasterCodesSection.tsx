// src/components/MasterCodesSection.tsx
// Link zur Code-Verwaltung — nur auf dem Master-Gerät sichtbar.

import { Link } from 'react-router-dom';
import { useMasterDevice } from '../settings/useMasterDevice';

export default function MasterCodesSection() {
  const master = useMasterDevice();
  if (master !== 'yes') return null;

  return (
    <section className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
      <h3 className="text-base font-semibold text-slate-800">Staffel-Codes</h3>
      <p className="mt-1 text-sm text-slate-600">
        Codes erstellen und verwalten (nur auf dem Master-Gerät sichtbar).
      </p>
      <div className="mt-3">
        <Link
          to="/voucher-admin"
          className="text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
        >
          Zur Code-Verwaltung →
        </Link>
      </div>
    </section>
  );
}
