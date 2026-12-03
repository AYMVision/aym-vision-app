import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Message, Reaction, BubbleTheme } from '../common/types';
import { useProfile } from '../profile/useProfile';
import { useTranslation } from 'react-i18next';

import AvatarLookCircle from './AvatarLookCircle';
import SmartImage from './SmartImage';
import { assetUrl } from '../common/assetUrl';
import { useNavigate } from 'react-router-dom';
import { unlockBonusById } from '../bonus/unlockBonusById.ts';
import { getLexikonEntry } from '../lexikon/lexikonIndex';
import AudioBubble from './AudioBubble';



// -----------------------------
// Themes
// -----------------------------
type BubbleThemeLite = { bg: string; border: string; text: string };

const MAIN_THEME_BY_SPEAKER: Record<string, BubbleThemeLite> = {
  Amy: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-900' }
};

const DEFAULT_MAIN_THEME: BubbleThemeLite = {
  bg: 'bg-blue-50',
  border: 'border-blue-200',
  text: 'text-blue-900',
};

// -----------------------------
// Helpers: image src resolving
// -----------------------------
function isAbsoluteish(v?: string) {
  if (!v) return false;
  return v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/') || v.startsWith('data:');
}

const MSG_IMG_WIDTHS = [512, 1024, 1536] as const;

function stripKnownSizeSuffix(src: string) {
  return src.replace(/-\d+\.(webp|avif|png|jpg|jpeg)$/i, '');
}

function buildMsgCandidates(rawSrc: string) {
  // Use assetUrl for all local paths (incl. those starting with /) so that
  // production builds with base:'./' resolve correctly on subpath deployments.
  // Only skip assetUrl for truly external URLs and data URIs.
  const isExternal = /^(https?:\/\/|data:)/.test(rawSrc);
  const src = isExternal ? rawSrc : assetUrl(rawSrc);

  const looksSized = /-\d+\.(webp|avif)$/i.test(src);
  if (!looksSized) return null;

  const base = stripKnownSizeSuffix(src);

  const avif = MSG_IMG_WIDTHS.map((w) => ({ src: `${base}-${w}.avif`, w }));
  const webp = MSG_IMG_WIDTHS.map((w) => ({ src: `${base}-${w}.webp`, w }));

  const fallback = `${base}-1024.webp`;
  return { avif, webp, fallback };
}

function PollCard({ poll }: { poll: NonNullable<Message['poll']> }) {
  const total = poll.options.reduce((s, o) => s + o.votes, 0);
  const maxVotes = Math.max(...poll.options.map((o) => o.votes));
  const sorted = [...poll.options].sort((a, b) => b.votes - a.votes);

  return (
    <div className="min-w-[200px] w-full">
      <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
        <span aria-hidden>📊</span>
        <span>Umfrage · Abgeschlossen</span>
      </div>
      {poll.question && (
        <p className="text-sm font-semibold text-slate-800 mb-3 leading-snug">{poll.question}</p>
      )}
      <div className="flex flex-col gap-2.5">
        {sorted.map((opt, i) => {
          const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
          const isWinner = opt.votes === maxVotes;
          return (
            <div key={i}>
              <div className="flex justify-between items-baseline mb-0.5">
                <span className={`text-sm font-medium ${isWinner ? 'text-emerald-700' : 'text-slate-600'}`}>
                  {isWinner && <span className="mr-1">✓</span>}{opt.text}
                </span>
                <span className="text-xs text-slate-400 ml-2">
                  {opt.votes} {opt.votes === 1 ? 'Stimme' : 'Stimmen'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${isWinner ? 'bg-emerald-400' : 'bg-slate-300'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 text-[11px] text-slate-400">{total} Stimmen insgesamt</div>
    </div>
  );
}

function MessageImage({ src, bleed }: { src?: string; bleed?: boolean }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!src) return null;

  const cand = buildMsgCandidates(src);
  const isExternal = /^(https?:\/\/|data:)/.test(src ?? '');
  const fullSrc = isExternal ? (src ?? '') : assetUrl(src ?? '');

  const imgClass = bleed
    ? 'w-full max-h-80 object-cover cursor-zoom-in block'
    : 'w-full rounded-lg mb-1 max-h-96 object-contain cursor-zoom-in';

  const imageEl = cand ? (
    <div className={bleed ? 'cursor-zoom-in' : 'cursor-zoom-in'} onClick={() => setLightboxOpen(true)}>
      <SmartImage
        alt=""
        className={imgClass}
        sizes="(min-width: 768px) 420px, 80vw"
        avif={cand.avif}
        webp={cand.webp}
        fallback={cand.fallback}
        onErrorFallback={assetUrl('media/ui/locked-512.webp')}
        loading="lazy"
        decoding="async"
      />
    </div>
  ) : (
    <img
      alt=""
      src={fullSrc}
      className={imgClass}
      loading="lazy"
      decoding="async"
      onClick={() => setLightboxOpen(true)}
    />
  );

  return (
    <>
      <div className="relative leading-none block overflow-hidden">
        {imageEl}
        <img
          src={assetUrl('media/ui/LABEL_AI_black_transparent.png')}
          alt=""
          aria-hidden
          className="absolute bottom-1.5 right-1.5 w-8 opacity-35 pointer-events-none select-none" style={{ filter: 'drop-shadow(0 0 3px white)' }}
        />
      </div>
      {lightboxOpen && createPortal(
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85"
          onClick={() => setLightboxOpen(false)}
        >
          <img
            alt=""
            src={fullSrc}
            className="max-w-[95vw] max-h-[90vh] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            aria-label="Schließen"
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/40 rounded-full w-9 h-9 flex items-center justify-center text-xl"
            onClick={() => setLightboxOpen(false)}
          >
            ✕
          </button>
        </div>,
        document.body
      )}
    </>
  );
}


function BubbleMeta({ msg, isMain }: { msg: Message; isMain: boolean }) {
  const fwd = msg.forwarded;
  const rep = msg.replyTo;

  if (!fwd && !rep) return null;

  return (
    <div className="mb-2 space-y-2">
      {fwd ? (
        <div>
          <div className={[
            'flex items-center gap-1 text-[11px] font-semibold leading-tight',
            isMain ? 'text-white/75' : 'text-slate-500',
          ].join(' ')}>
            <span aria-hidden>↪</span>
            <span>Weitergeleitet</span>
          </div>
          {(fwd.fromName || fwd.fromChatLabel) ? (
            <div className={[
              'text-[11px] leading-tight mt-0.5 pl-3.5',
              isMain ? 'text-white/60' : 'text-slate-400',
            ].join(' ')}>
              {[
                fwd.fromName ? `von ${fwd.fromName}` : null,
                fwd.fromChatLabel ?? null,
              ].filter(Boolean).join(' · ')}
            </div>
          ) : null}
        </div>
      ) : null}

      {rep ? (
        <div
  className={[
    'rounded-xl border px-3 py-2',
    isMain ? 'border-white/30 bg-white/15' : 'border-slate-200 bg-white/70',
  ].join(' ')}
>

          <div
  className={[
    'text-[11px] font-bold leading-tight',
    isMain ? 'text-white/90' : 'text-slate-700',
  ].join(' ')}
>

            {rep.speakerName ?? 'Antwort'}
          </div>
          <div
  className={[
    'text-[12px] leading-snug line-clamp-2',
    isMain ? 'text-white/80' : 'text-slate-600',
  ].join(' ')}
>

            {rep.text}
          </div>
        </div>
      ) : null}
    </div>
  );
}



// -----------------------------
// Avatar resolving (characters)
// -----------------------------
const DEFAULT_CHARACTER_ID = 'default';
const AVATAR_SIZES = [256, 512] as const;
const CHARACTER_AVATAR_ROOT = 'media/story/characters';

function isLikelyUrlOrPath(v?: string) {
  if (!v) return false;
  return v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/') || v.startsWith('data:');
}

function normalizeCharacterId(v?: string) {
  const id = (v ?? '').trim().toLowerCase();
  return id || DEFAULT_CHARACTER_ID;
}

function characterAvatarCandidates(avatar?: string) {
  if (isLikelyUrlOrPath(avatar)) {
    return {
      avif: undefined as { src: string; w: number }[] | undefined,
      webp: undefined as { src: string; w: number }[] | undefined,
      fallback: avatar!,
      onErrorFallback: assetUrl(`${CHARACTER_AVATAR_ROOT}/${DEFAULT_CHARACTER_ID}-256.webp`),
    };
  }

  const id = normalizeCharacterId(avatar);

  return {
    avif: AVATAR_SIZES.map((w) => ({ src: assetUrl(`${CHARACTER_AVATAR_ROOT}/${id}-${w}.avif`), w })),
    webp: AVATAR_SIZES.map((w) => ({ src: assetUrl(`${CHARACTER_AVATAR_ROOT}/${id}-${w}.webp`), w })),
    fallback: assetUrl(`${CHARACTER_AVATAR_ROOT}/${id}-256.webp`),
    onErrorFallback: assetUrl(`${CHARACTER_AVATAR_ROOT}/${DEFAULT_CHARACTER_ID}-256.webp`),
  };
}

function CharacterAvatar({
  avatar,
  name,
  fallbackLetter,
}: {
  avatar?: string;
  name?: string;
  fallbackLetter: string;
}) {
  const img = characterAvatarCandidates(avatar);

  return (
    <div className="w-16 h-16 rounded-full flex-shrink-0 bg-white border border-slate-200 overflow-hidden">
      <SmartImage
        alt={name || fallbackLetter}
        className="w-full h-full object-cover"
        width={48}
        height={48}
        sizes="48px"
        avif={img.avif}
        webp={img.webp}
        fallback={img.fallback}
        onErrorFallback={img.onErrorFallback}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

// -----------------------------
// UI helpers
// -----------------------------
function ReactionPills({ reactions }: { reactions?: Reaction[] }) {
  if (!reactions?.length) return null;

  return (
    <div className="absolute -bottom-0.3 right-2 flex gap-1">
      {reactions.map((r, i) => (
        <span
          key={`${r.type ?? 'r'}-${r.emoji}-${i}`}
          className="px-1.5 py-0.5 text-base bg-white border border-gray-200 rounded-full shadow-sm leading-none"
          title={r.type ?? undefined}
        >
          {r.emoji}
        </span>
      ))}
    </div>
  );
}

function ReplyPreview({
  text,
  speakerName,
  inverted,
}: {
  text: string;
  speakerName?: string;
  inverted?: boolean;
}) {
  return (
    <div
      className={[
        'mb-1 rounded-lg px-2 py-1 text-sm min-w-0 border',
        inverted ? 'bg-white/15 border-white/25' : 'bg-gray-50 border-gray-200',
      ].join(' ')}
    >
      {speakerName && (
        <div className={['font-semibold leading-tight truncate', inverted ? 'text-white' : 'text-gray-700'].join(' ')}>
          {speakerName}
        </div>
      )}
      <div className={['line-clamp-2', inverted ? 'text-blue-50' : 'text-gray-600'].join(' ')}>
        {text}
      </div>
    </div>
  );
}

function TimeStamp({ value, align = 'end' }: { value?: string; align?: 'end' | 'start' | 'center' }) {
  if (!value) return null;
  const cls =
    align === 'start' ? 'justify-start' : align === 'center' ? 'justify-center' : 'justify-end';
  return (
    <div className={`mt-1 flex items-center ${cls}`}>
      <span className="text-[11px] text-anthracite-400">{value}</span>
    </div>
  );
}
interface ChatMessageProps {
  message: Message;
  onOpenBonusLink?: (payload: { linkTo: string; bonusId?: string }) => void;
  onOpenLexikonTerm?: (termId: string) => void;
}

/** Parse [[termId]] and @Name tokens in text and return mixed array of strings + spans */
function renderWithLexikonTerms(
  text: string,
  onOpenLexikonTerm?: (termId: string) => void,
  lang?: string
): React.ReactNode {
  const hasTerm = onOpenLexikonTerm && text.includes('[[');
  const hasMention = /@[A-ZÄÖÜ][a-zA-ZäöüÄÖÜ]+/.test(text);

  if (!hasTerm && !hasMention) return text;

  const parts = text.split(/(\[\[[\w-]+\]\]|@[A-ZÄÖÜ][a-zA-ZäöüÄÖÜ]+)/g);
  return parts.map((part, i) => {
    const termMatch = part.match(/^\[\[([\w-]+)\]\]$/);
    if (termMatch && onOpenLexikonTerm) {
      const termId = termMatch[1];
      const entry = getLexikonEntry(termId, lang);
      const rawTitle = entry?.title ?? termId.replace(/-/g, ' ');
      const displayText = rawTitle.replace(/\s*\([^)]*\)$/, '');
      return (
        <button
          key={i}
          onClick={() => onOpenLexikonTerm(termId)}
          className="inline underline decoration-dotted decoration-teal-500 text-teal-700 font-medium cursor-pointer"
        >
          {displayText}
        </button>
      );
    }
    if (/^@[A-ZÄÖÜ][a-zA-ZäöüÄÖÜ]+$/.test(part)) {
      return <span key={i} className="italic">{part}</span>;
    }
    return part;
  });
}

function MessageBody({
  message,
  isMain,
  mainTextClass,
  chatName,
  onOpenLexikonTerm,
  lang,
}: {
  message: Message;
  isMain: boolean;
  mainTextClass: string;
  chatName?: string;
  onOpenLexikonTerm?: (termId: string) => void;
  lang?: string;
}) {
  if (message.type === 'audio') {
    if (!message.audioSrc) return null;
    return (
      <AudioBubble
        src={message.audioSrc}
        label={message.audioLabel ?? 'Sprachnachricht'}
        durationSec={message.audioDurationSec}
      />
    );
  }

  if (message.type === 'video') {
    if (!message.videoSrc) return null;
    return (
      <video
        src={assetUrl(message.videoSrc)}
        controls
        playsInline
        preload="metadata"
        className="w-full max-w-xs rounded-lg block"
      />
    );
  }

  if (!message.content) return null;

  const resolvedContent = message.content.replace(
    /\{\{chatName\}\}/g,
    (chatName ?? '').trim() || 'du'
  );

  return (
    <p className={`text-lg min-w-0 break-words leading-relaxed whitespace-pre-line ${isMain ? mainTextClass : 'text-anthracite-800'}`}>
      {renderWithLexikonTerms(resolvedContent, onOpenLexikonTerm, lang)}
    </p>
  );
}



function GhostLinkButton({ label }: { label: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');

  function handleClick() {
    if (state !== 'idle') return;
    setState('loading');
    setTimeout(() => setState('done'), 1800);
  }

  return (
    <div className="flex justify-center my-2">
      <div className="max-w-[92%] rounded-2xl px-3 py-3 bg-zinc-900 border border-zinc-700 text-center">
        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Link</div>
        <button
          type="button"
          onClick={handleClick}
          disabled={state === 'loading'}
          className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-extrabold tracking-wide transition-all
            bg-orange-500 text-white hover:bg-orange-400 active:scale-95 disabled:opacity-60
            shadow-[0_0_14px_rgba(249,115,22,0.5)]"
        >
          {state === 'loading' ? (
            <>
              <span className="animate-spin">👁️</span>
              <span>Verbinde …</span>
            </>
          ) : state === 'done' ? (
            <>👁️ Verbunden</>
          ) : (
            <>👁️ {label}</>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ChatMessage({ message, onOpenBonusLink, onOpenLexikonTerm }: ChatMessageProps) {
  const { profile } = useProfile();
  const { t, i18n } = useTranslation('stories');
  const lang = (i18n.resolvedLanguage ?? i18n.language).startsWith('en') ? 'en' : 'de';

  const navigate = useNavigate();

  const isUser = message.type === 'user';
  const isMain = message.type === 'main';
  const isSystem = message.type === 'system';

  const hasReactions = !!message.reactions?.length;

  const bubbleBottomPad = hasReactions ? 'pb-3' : '';

  const speakerTheme: BubbleTheme | undefined = message.speaker?.mainTheme;
  const mainTheme =
    (isMain && speakerTheme) ||
    (isMain && message.speaker?.name && MAIN_THEME_BY_SPEAKER[message.speaker.name]) ||
    DEFAULT_MAIN_THEME;

  // -----------------------------
  // Image src normalisieren
  // -----------------------------
  const imgSrc = message.image || undefined;

  // -----------------------------
  // System (center)
  // -----------------------------
  if (isSystem) {
    // ✅ chat-switch wird als Mini-Header in Story.tsx gerendert → hier ausblenden
    if (message.kind === 'chat-switch' && message.scene) return null;

    if (message.type === 'system' && message.image) {
  return (
    <div className="my-3 w-full relative overflow-hidden leading-none">
      <img
        src={assetUrl(message.image)}
        alt=""
        className="block w-full h-auto object-contain"
        loading="lazy"
      />
      <img
        src={assetUrl('media/ui/LABEL_AI_black_transparent.png')}
        alt=""
        aria-hidden
        className="absolute bottom-1.5 right-1.5 w-8 opacity-35 pointer-events-none select-none" style={{ filter: 'drop-shadow(0 0 3px white)' }}
      />
    </div>
  );
}

if (message.kind === 'chapter-divider') {
  return (
    <div className="flex justify-center my-4">
      <div className="px-4 py-2 rounded-2xl bg-white/85 border border-slate-200 text-center shadow-sm">
        <div className="text-xs font-semibold tracking-wide text-slate-500">
          {message.chapterMeta?.title ?? message.content}
        </div>

        {message.chapterMeta?.subtitle ? (
          <div className="mt-1 text-[11px] text-slate-400">
            {message.chapterMeta.subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
}

    if (message.kind === 'ghost-link') {
      return <GhostLinkButton label={message.content ?? 'DAS AUGE ÖFFNEN'} />;
    }

    // ✅ NEU: bonus-link (klickbar)
    if (message.kind === 'bonus-link') {
      const title = String(message.content ?? '📰 Extra');
      const linkTo = (message as any).linkTo as string | undefined;
      const linkLabel = (message as any).linkLabel as string | undefined;

      return (
        <div className="flex justify-center my-2">
          <div className="max-w-[92%] rounded-2xl px-3 py-3 bg-white/85 border border-slate-200 backdrop-blur text-center">
            <div className="text-xs text-slate-600 font-semibold">{title}</div>

            {linkTo ? (
              <button
                type="button"
                className="mt-2 inline-flex items-center justify-center rounded-2xl px-4 py-2 text-xs font-extrabold bg-slate-900 text-white hover:bg-slate-800"
onClick={() => {
  const bid = (message as any).bonusId as string | undefined;

  // ✅ Delegiere an Story (damit Scroll + Snap korrekt gespeichert werden)
  if (onOpenBonusLink && linkTo) {
    onOpenBonusLink({ linkTo, bonusId: bid });
    return;
  }

  // Fallback: altes Verhalten (nur falls woanders verwendet)
  if (bid) unlockBonusById(bid);

  navigate(linkTo);
}}



              >
                {linkLabel ?? 'Jetzt öffnen →'}
              </button>
            ) : null}

            {message.timestamp ? (
              <div className="mt-1 text-[0.65rem] text-slate-400">{message.timestamp}</div>
            ) : null}
          </div>
        </div>
      );
    }

    const isSwitch = message.kind === 'chat-switch' && !!message.scene;
    const tone = message.scene?.tone;

    const emoji = tone === 'class' ? '🏫' : tone === 'newsroom' ? '📰' : '🔒';

    // labelKey ist i18n key → übersetzen, wenn möglich
    const label = isSwitch && message.scene?.labelKey ? t(message.scene.labelKey) : '';

    // optionaler Titel (z.B. "Klasse 7b")
    const switchTitle = isSwitch && message.scene?.title ? message.scene.title : '';

    // Teilnehmer nur anzeigen, wenn es keinen title gibt
    const participants =
      isSwitch && !switchTitle && message.scene?.participants?.length
        ? message.scene.participants.map((p) => p.name).join(', ')
        : '';

    return (
      <div className="flex justify-center my-2">
        <div className="max-w-[90%] rounded-2xl px-3 py-2 bg-white/80 border border-slate-200 backdrop-blur text-center">
          {/* ✅ System-Bild anzeigen, falls vorhanden */}
          <MessageImage src={imgSrc} />

          {isSwitch ? (
            <>
              <div className="text-xs text-slate-500 font-medium">
                {emoji} {label || 'Chat'}
              </div>

              {(switchTitle || participants) && (
                <div className="text-[0.72rem] text-slate-400 mt-0.5">
                  {switchTitle || participants}
                </div>
              )}
            </>
          ) : (
            <>
              {message.content ? (
                <div className="text-xs text-slate-500 whitespace-pre-line">{message.content}</div>
              ) : null}
            </>
          )}

          {message.timestamp ? (
            <div className="mt-1 text-[0.65rem] text-slate-400">{message.timestamp}</div>
          ) : null}
        </div>
      </div>
    );
  }


  // -----------------------------
  // Safety card (right)
  // -----------------------------
  if (message.kind === 'safety-self-harm') {
    return (
      <div className="w-full flex justify-end items-end gap-2 my-1">
          <div className="relative min-w-0 max-w-[82%] break-words rounded-2xl rounded-br-md p-3 shadow-sm bg-red-50 border border-red-200">
            {message.speaker?.name && (
              <p className="text-sm font-semibold text-anthracite-600 mb-1 text-left">
                {message.speaker.name}
              </p>
            )}

            {message.content && <p className="text-base text-red-900 break-words">{message.content}</p>}

            <div className="mt-3 flex flex-col gap-2 min-w-0">
              <a className="min-w-0 break-words px-3 py-2 rounded-xl bg-white border border-red-200 text-sm font-semibold text-red-900 hover:bg-red-100" href="tel:112">
                112 (Notfall)
              </a>
              <a className="min-w-0 break-words px-3 py-2 rounded-xl bg-white border border-red-200 text-sm font-semibold text-red-900 hover:bg-red-100" href="tel:116123">
                TelefonSeelsorge 116 123 (kostenlos &amp; anonym)
              </a>
              <a className="min-w-0 break-words px-3 py-2 rounded-xl bg-white border border-red-200 text-sm font-semibold text-red-900 hover:bg-red-100" href="tel:116111">
                Nummer gegen Kummer 116 111 (für Kinder/Jugendliche)
              </a>
            </div>

            <p className="mt-3 text-xs text-red-800 break-words">
              Sprich jetzt mit einem Erwachsenen in deiner Nähe. Diese Angebote sind unabhängig von dieser App.
            </p>

            <TimeStamp value={message.timestamp} />

          </div>

          <CharacterAvatar
            avatar={message.speaker?.avatar}
            name={message.speaker?.name}
            fallbackLetter={message.speaker?.name?.charAt(0) || 'A'}
          />
        </div>
    );
  }


  // -----------------------------
  // User (right)
  // -----------------------------
  if (isUser) {
    return (
      <div className="w-full flex justify-end items-end gap-2 my-1">
          <div
            className={[
              'relative min-w-0 max-w-[82%] break-words rounded-2xl rounded-br-md p-2 shadow-md',
              'bg-blue-600/60 text-white',
              bubbleBottomPad,
            ].join(' ')}
          >
<BubbleMeta msg={message} isMain={true} />


<MessageImage src={imgSrc} />

<MessageBody
  message={message}
  isMain={true}
  mainTextClass="text-white"
  chatName={profile.chatName}
  onOpenLexikonTerm={onOpenLexikonTerm}
  lang={lang}
/>



            <TimeStamp value={message.timestamp} />

            <div className="flex items-center justify-end gap-1 -mt-1" aria-hidden="true">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-blue-100" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" transform="translate(4, 0)" />
              </svg>
            </div>

            <ReactionPills reactions={message.reactions} />
          </div>

          <AvatarLookCircle
            avatarBaseId={profile.avatarBaseId}
            equipment={profile.equipment}
            size={64}
            className="rounded-full border-slate-200 bg-white flex-shrink-0 w-16 h-16"
            alt="Du"
          />
        </div>
    );
  }

  // -----------------------------
  // Main (left) + Other (left)
  // -----------------------------
  const imageOnly = !!imgSrc && !message.content && !message.poll;
  return (
    <div className="w-full flex items-end gap-2 justify-start my-2.5">
      <CharacterAvatar
        avatar={message.speaker?.avatar}
        name={message.speaker?.name}
        fallbackLetter={message.speaker?.name?.charAt(0) || 'A'}
      />

      <div
        className={[
          'relative min-w-0 max-w-[86%] break-words rounded-2xl rounded-bl-md shadow-sm border',
          imageOnly ? 'p-0 overflow-hidden' : 'p-2',
          bubbleBottomPad,
          isMain ? `${mainTheme.bg} ${mainTheme.border}` : 'bg-white border-gray-200',
        ].join(' ')}
      >
        {message.speaker?.name && (
          <p className={`text-sm font-semibold text-anthracite-600 mb-0.5 text-left ${imageOnly ? 'px-2 pt-2' : ''}`}>
            {message.speaker.name}
          </p>
        )}

        <BubbleMeta msg={message} isMain={isMain} />
        <MessageImage src={imgSrc} bleed={imageOnly} />
        {message.poll
          ? <PollCard poll={message.poll} />
          : <MessageBody
              message={message}
              isMain={isMain}
              mainTextClass={mainTheme.text}
              chatName={profile.chatName}
              onOpenLexikonTerm={onOpenLexikonTerm}
              lang={lang}
            />
        }

        <div className={imageOnly ? 'px-2 pb-1' : ''}>
          <TimeStamp value={message.timestamp} align="start" />
        </div>
        <ReactionPills reactions={message.reactions} />
      </div>
    </div>
  );
}
