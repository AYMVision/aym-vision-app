import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { AGB_SECTIONS, AGB_STAND, type AgbBlock } from '../legal/agbContent';

// Macht Web-Adressen und die E-Mail-Adresse im AGB-Text anklickbar.
// Der sichtbare Text bleibt dabei unverändert.
const LINK_RE = /(https:\/\/www\.amysurfwing\.de\/(?:#\/[a-z-]+)?|hello@amysurfwing\.de)/g;

function linkify(text: string): ReactNode[] {
  return text.split(LINK_RE).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    if (part.includes('@')) {
      return (
        <a key={i} href={`mailto:${part}`} className="underline hover:text-slate-900">
          {part}
        </a>
      );
    }
    const route = part.split('#')[1] ?? '/';
    return (
      <Link key={i} to={route} className="underline hover:text-slate-900">
        {part}
      </Link>
    );
  });
}

function Block({ block }: { block: AgbBlock }) {
  switch (block.kind) {
    case 'p':
      return <p>{linkify(block.text)}</p>;
    case 'heading':
      return <p className="font-bold text-slate-900 pt-1">{block.text}</p>;
    case 'bullets':
      return (
        <ul className="list-disc pl-5 space-y-1.5">
          {block.items.map((item, i) => (
            <li key={i}>{linkify(item)}</li>
          ))}
        </ul>
      );
    case 'form':
      return (
        <div className="rounded-xl border border-slate-300 bg-slate-100 p-4 font-normal">
          <p className="font-bold text-slate-900 mb-2">Muster-Widerrufsformular</p>
          {block.lines.map((line, i) =>
            line === '' ? <div key={i} className="h-2" /> : <p key={i}>{linkify(line)}</p>,
          )}
        </div>
      );
  }
}

function scrollToSection(num: string) {
  document.getElementById(`ziffer-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Agb() {
  return (
    <Layout>
      <div className="w-full max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <article className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 sm:p-8 print:shadow-none print:border-0">
          <h1 className="text-2xl font-extrabold text-[var(--color-teal-900)]">
            Allgemeine Nutzungsbedingungen für AMY SURFWING
          </h1>
          <p className="mt-2 text-sm text-slate-500">Stand: {AGB_STAND}</p>

          <div className="mt-4 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="text-sm font-semibold text-[var(--color-teal-700)] hover:text-[var(--color-teal-900)] underline"
            >
              🖨 Drucken oder als PDF speichern
            </button>
          </div>

          {/* Inhaltsübersicht */}
          <nav aria-label="Inhalt" className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-4 print:hidden">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Inhalt</p>
            <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
              {AGB_SECTIONS.map((s) => (
                <li key={s.num}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(s.num)}
                    className="text-left text-slate-700 hover:text-[var(--color-teal-800)] hover:underline"
                  >
                    {s.num}. {s.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-8 space-y-8 text-sm text-slate-700 leading-relaxed">
            {AGB_SECTIONS.map((section) => (
              <section key={section.num} id={`ziffer-${section.num}`} className="scroll-mt-24">
                <h2 className="text-base font-extrabold text-slate-900">
                  {section.num}. {section.title}
                </h2>
                <div className="mt-3 space-y-4">
                  {section.clauses.map((clause) => (
                    <div key={clause.num} id={`ziffer-${clause.num}`} className="flex gap-3 scroll-mt-24">
                      <span className="shrink-0 w-10 font-semibold text-slate-500">{clause.num}</span>
                      <div className="min-w-0 flex-1 space-y-3">
                        {clause.blocks.map((b, i) => (
                          <Block key={i} block={b} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </Layout>
  );
}
