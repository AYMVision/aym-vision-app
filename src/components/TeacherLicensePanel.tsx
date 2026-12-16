// src/components/TeacherLicensePanel.tsx
// Lehrkraft-Lizenz: Stand, Ablaufdatum, Erinnerung (ab 30 Tage vorher) und Hinweis nach Ablauf.
// Wird im Verwaltungsbereich (Lehrkraft-Gerät) und als schmaler Hinweis in der Story-Übersicht genutzt.

import { Link } from 'react-router-dom';
import { loadProfilesIndex } from '../profile/profileIndex';
import { getActiveProfileId } from '../profile/profileStorage';
import {
  formatTeacherUntil,
  isTeacherLicenseExpired,
  isTeacherProfile,
  shouldShowTeacherReminder,
  teacherDaysLeft,
} from '../gating/teacherLicense';

const CONTACT = 'hello@amysurfwing.de';

function daysText(days: number | null): string {
  if (days === null) return '';
  if (days <= 0) return 'läuft heute ab';
  if (days === 1) return 'noch 1 Tag';
  return `noch ${days} Tage`;
}

/** Verwaltungsbereich: alle Lehrkraft-Profile dieses Geräts */
export default function TeacherLicensePanel() {
  const teachers = loadProfilesIndex().filter((p) => isTeacherProfile(p.id));
  if (teachers.length === 0) return null;

  return (
    <section className="mt-6 rounded-2xl border-2 border-teal-200 bg-teal-50 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🧑‍🏫</span>
        <h2 className="text-base font-extrabold text-teal-900">Pädagogen- und Unterrichtslizenz</h2>
      </div>
      <ul className="space-y-2">
        {teachers.map((p) => {
          const expired = isTeacherLicenseExpired(p.id);
          const until = formatTeacherUntil(p.id);
          const remind = shouldShowTeacherReminder(p.id);
          return (
            <li key={p.id} className="rounded-xl bg-white border border-teal-100 px-4 py-3 text-sm">
              <div className="font-semibold text-slate-900">{p.displayName}</div>
              {expired ? (
                <p className="mt-0.5 text-amber-800">
                  Lizenz abgelaufen{until ? ` am ${until}` : ''}. Staffel 1 ist in diesem Profil nicht mehr frei.
                </p>
              ) : (
                <p className="mt-0.5 text-teal-800">
                  ✓ Staffel 1 komplett frei{until ? ` – bis einschließlich ${until}` : ''}
                  {remind ? ` (${daysText(teacherDaysLeft(p.id))})` : ''}
                </p>
              )}
              {(expired || remind) && (
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Verlängerung: Schreiben Sie uns an{' '}
                  <a className="font-semibold underline" href={`mailto:${CONTACT}?subject=Verl%C3%A4ngerung%20Lehrkraft-Lizenz`}>{CONTACT}</a>.
                  Den neuen Code lösen Sie unter{' '}
                  <Link to="/lehrkraft-einrichten" className="font-semibold underline">Lehrkraft-Zugang einrichten</Link> ein.
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-teal-900/70 leading-relaxed">
        In Lehrkraft-Profilen sind alle Kapitel direkt anwählbar, ohne Tages- oder Wochensperre.
        Es werden keine Lernstände von Schülerinnen und Schülern erfasst, und es sind keine Einwilligungen nötig.
      </p>
    </section>
  );
}

/** Story-Übersicht: Erinnerung bzw. Ablauf-Hinweis nur für das aktive Lehrkraft-Profil */
export function TeacherLicenseNotice() {
  const pid = getActiveProfileId();
  if (!isTeacherProfile(pid)) return null;
  const expired = isTeacherLicenseExpired(pid);
  const remind = shouldShowTeacherReminder(pid);
  const until = formatTeacherUntil(pid);

  if (!expired && !remind) {
    return (
      <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
        🧑‍🏫 <strong>Lehrkraft-Zugang</strong> – die ganze Staffel 1 ist frei. Jedes Kapitel ist direkt anwählbar
        {until ? ` (bis ${until})` : ''}.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 leading-relaxed">
      {expired ? (
        <>🧑‍🏫 Ihre Lehrkraft-Lizenz ist{until ? ` am ${until}` : ''} abgelaufen.</>
      ) : (
        <>🧑‍🏫 Ihre Lehrkraft-Lizenz läuft am <strong>{until}</strong> ab ({daysText(teacherDaysLeft(pid))}).</>
      )}{' '}
      Für eine Verlängerung schreiben Sie uns an{' '}
      <a className="font-semibold underline" href={`mailto:${CONTACT}?subject=Verl%C3%A4ngerung%20Lehrkraft-Lizenz`}>{CONTACT}</a>.
    </div>
  );
}
