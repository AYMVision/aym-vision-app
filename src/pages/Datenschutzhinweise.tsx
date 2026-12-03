import Layout from '../components/Layout';

export default function Datenschutzhinweise() {
  return (
    <Layout title="Datenschutzhinweise">
      <div className="w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
          <h1 className="text-2xl font-extrabold text-[var(--color-teal-900)]">
            Datenschutzhinweise für Sorgeberechtigte
          </h1>
          <p className="text-sm text-slate-500">
            Informationen nach Art. 13 und 14 DSGVO — Inhalt folgt.
          </p>
        </div>
      </div>
    </Layout>
  );
}
