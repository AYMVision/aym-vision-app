// src/pages/Trailer.tsx
import { useState } from 'react';
import Layout from '../components/Layout';

const TRAILER_URL = '/media/ui/Amy_Surfwing_Trailer_klein.mp4';

export default function Trailer() {
  const [playing, setPlaying] = useState(false);

  return (
    <Layout>
      <div className="w-full max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
            Trailer
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            Amy Surfwing – Staffel 1
          </h1>
        </div>

        <div className="rounded-2xl overflow-hidden bg-slate-900 shadow-lg">
          {playing ? (
            <video
              controls
              autoPlay
              playsInline
              className="w-full"
              style={{ aspectRatio: '16/9' }}
            >
              <source src={TRAILER_URL} type="video/mp4" />
            </video>
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="relative w-full block overflow-hidden group"
              style={{ aspectRatio: '16/9' }}
              aria-label="Trailer abspielen"
            >
              <video
                src={TRAILER_URL}
                preload="metadata"
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/55 transition-colors">
                <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-2xl">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-9 h-9 text-slate-900 ml-1">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={TRAILER_URL}
            download
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-300 transition-colors shadow-sm"
          >
            ⬇ Trailer herunterladen
          </a>
          <a
            href="/#/presse"
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-100 transition-colors"
          >
            Zur Pressemappe →
          </a>
        </div>
      </div>
    </Layout>
  );
}
