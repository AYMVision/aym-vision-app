import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function Privacy() {
  return (
    <Layout>
      <div className="w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-4">
          <h1 className="text-2xl font-extrabold text-[var(--color-teal-900)]">
            Datenschutz & Sicherheit
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Die vollständigen Datenschutzhinweise für Sorgeberechtigte findest du hier:{' '}
            <Link
              to="/datenschutzhinweise"
              className="underline text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)]"
            >
              Datenschutzhinweise für Sorgeberechtigte →
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
