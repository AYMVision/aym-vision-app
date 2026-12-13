// src/pages/TransferPage.tsx
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { isEducationMode } from '../settings/appSettings';
import { getActiveProfileId, setActiveProfileId } from '../profile/profileStorage';
import { createProfile, getProfileMeta } from '../profile/profileIndex';
import { isProfileEmpty } from '../move/moveActions';
import {
  decodeTransferPayload,
  buildPreview,
  applyTransferPayload,
  type TransferPreview,
} from '../common/transferLink';

function PreviewRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}

export default function TransferPage() {
  const { data } = useParams<{ data: string }>();
  const navigate = useNavigate();

  const [step, setStep] = useState<'preview' | 'confirm' | 'done'>('preview');
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  const activeId = getActiveProfileId();
  const activeName = activeId ? getProfileMeta(activeId)?.displayName ?? '' : '';
  const activeEmpty = activeId ? isProfileEmpty(activeId) : true;

  // Schulmodus: Übernahme nur im Verwaltungsbereich
  if (isEducationMode()) {
    return (
      <Layout backPath="/" hideFooter>
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h1 className="text-lg font-bold text-slate-900">Spielstand übernehmen</h1>
            <p className="text-sm text-slate-600">
              Auf Schulgeräten wird ein Spielstand nur von der Lehrkraft im Verwaltungsbereich übernommen
              (💾 Spielstand sichern &amp; umziehen).
            </p>
            <Link
              to="/adult-settings"
              state={{ openSection: 'move' }}
              className="inline-block rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Zum Verwaltungsbereich
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (!data) {
    return (
      <Layout backPath="/" hideFooter>
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <p className="text-slate-600">Kein Transfer-Link erkannt.</p>
        </div>
      </Layout>
    );
  }

  const decoded = decodeTransferPayload(data);

  if (!decoded.ok) {
    return (
      <Layout backPath="/" hideFooter>
        <div className="mx-auto max-w-xl px-4 py-12">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="text-lg font-bold text-red-800">Ungültiger Transfer-Link</h1>
            <p className="mt-2 text-sm text-red-700">{decoded.error}</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Zur Startseite
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const payload = decoded.payload;
  const preview: TransferPreview = buildPreview(payload);
  const exportDate = new Date(preview.exportedAt).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });

  function handleApply(target: 'active' | 'new') {
    try {
      if (target === 'new') {
        const p = createProfile(newName.trim() || 'Profil');
        setActiveProfileId(p.id);
      }
      applyTransferPayload(payload);
      setStep('done');
      setTimeout(() => window.location.replace(window.location.origin + window.location.pathname + '#/'), 1800);
    } catch {
      setError('Beim Importieren ist ein Fehler aufgetreten. Bitte versuche es erneut.');
    }
  }

  if (step === 'done') {
    return (
      <Layout backPath="/" hideFooter>
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-xl font-bold text-emerald-800">Übertragen!</h1>
          <p className="mt-2 text-sm text-slate-600">Dein Spielstand wurde erfolgreich übernommen. Die App wird neu geladen …</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout backPath="/" hideFooter>
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Spielstand übertragen</h1>
          <p className="mt-2 text-sm text-slate-600">
            Du möchtest deinen Spielstand auf dieses Gerät übertragen. Überprüfe die Daten unten und bestätige dann den Import.
          </p>
        </div>

        {/* Preview card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-2xl">📦</span>
            <div>
              <div className="text-sm font-semibold text-slate-900">Spielstand vom {exportDate}</div>
              <div className="text-xs text-slate-500">Enthält folgende Daten:</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-1">
            <PreviewRow label="Abgeschlossene Kapitel" value={preview.chaptersCompleted} />
            <PreviewRow label="Abgeschlossene Episoden" value={preview.episodesCompleted} />
            <PreviewRow label="Sticker verdient" value={preview.stickersEarned} />
            <PreviewRow label="Münzen" value={preview.coins} />
          </div>

          <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800 leading-relaxed">
            <strong>Nicht enthalten:</strong> Namen, Chatverläufe, eigene Texte und Antworten, Nutzungszeiten und Einstellungen des Verwaltungsbereichs – diese bleiben auf dem Quell-Gerät.
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 'preview' && (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => (activeEmpty ? handleApply('active') : setStep('confirm'))}
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Spielstand jetzt übernehmen →
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Abbrechen
            </button>
          </div>
        )}

        {step === 'confirm' && (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <p className="text-sm font-semibold text-slate-900">Als neues Profil anlegen (empfohlen)</p>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name des Kindes"
                maxLength={30}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-[16px] outline-none focus:border-slate-500"
              />
              <button
                type="button"
                onClick={() => handleApply('new')}
                disabled={!newName.trim()}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Neues Profil anlegen und übernehmen
              </button>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-3">
              <p className="text-sm text-amber-900">
                Oder den Spielstand von „{activeName || 'diesem Profil'}“ ersetzen. Der bisherige Fortschritt dieses Profils geht dabei verloren.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleApply('active')}
                  className="rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100"
                >
                  „{activeName || 'Profil'}“ ersetzen
                </button>
                <button
                  type="button"
                  onClick={() => setStep('preview')}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Zurück
                </button>
              </div>
            </div>
          </div>
        )}

        <p className="mt-6 text-xs text-slate-500 leading-relaxed">
          Gehört zu diesem Profil eine gekaufte Staffel oder ein eingelöster Code? Dann danach unter
          „💾 Spielstand sichern &amp; umziehen“ → „Spielstand auf dieses Gerät übernehmen“ die 24 Wörter eingeben.
          Noch einfacher: gleich dort beginnen – der Ablauf fragt erst nach den Wörtern und dann nach dem Link.
        </p>
      </div>
    </Layout>
  );
}
