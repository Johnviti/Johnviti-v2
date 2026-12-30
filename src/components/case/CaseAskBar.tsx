import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { whatsappUrl } from '@/lib/whatsapp';

/**
 * Barra flutuante "pergunte sobre este projeto". O envio abre o WhatsApp em
 * nova aba, com a pergunta preenchida e o nome do projeto. `avatarSrc` é
 * opcional — sem foto, cai nas iniciais "JA".
 *
 * O placeholder alterna entre algumas sugestões com efeito de máquina de
 * escrever, só enquanto o campo está vazio e sem foco.
 */
const SUGGESTIONS: Record<'pt' | 'en', string[]> = {
  pt: [
    'Dúvida sobre o projeto? Pergunte pelo WhatsApp...',
    'O que quer saber? Respondo pelo WhatsApp...',
    'Sua pergunta vai direto pro meu WhatsApp...',
  ],
  en: [
    'Questions about this project? Ask on WhatsApp...',
    'What do you want to know? I reply on WhatsApp...',
    'Your question goes straight to my WhatsApp...',
  ],
};

const TYPE_MS = 45;
const DELETE_MS = 25;
const HOLD_MS = 1800;
const PAUSE_MS = 400;

function useTypewriter(phrases: string[], enabled: boolean) {
  const [text, setText] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    if (!enabled || !phrases.length) {
      setText('');
      return;
    }

    let charIndex = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const phrase = phrases[indexRef.current % phrases.length];

      if (!deleting) {
        charIndex += 1;
        setText(phrase.slice(0, charIndex));
        if (charIndex >= phrase.length) {
          deleting = true;
          timer = setTimeout(tick, HOLD_MS);
          return;
        }
        timer = setTimeout(tick, TYPE_MS);
        return;
      }

      charIndex -= 1;
      setText(phrase.slice(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        indexRef.current += 1;
        timer = setTimeout(tick, PAUSE_MS);
        return;
      }
      timer = setTimeout(tick, DELETE_MS);
    };

    timer = setTimeout(tick, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [phrases, enabled]);

  return text;
}

export default function CaseAskBar({
  projectName,
  avatarSrc,
  className,
}: {
  /** Nome do projeto citado na mensagem. */
  projectName: string;
  /** Foto circular à esquerda; sem ela, mostra as iniciais "JA". */
  avatarSrc?: string;
  className?: string;
}) {
  const { t, lang } = useI18n();
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const placeholder = useTypewriter(SUGGESTIONS[lang], !focused && value === '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const question = value.trim();
    if (!question) return;
    const message =
      lang === 'en'
        ? `About the ${projectName} project: ${question}`
        : `Sobre o projeto ${projectName}: ${question}`;
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
    setValue('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={t('case.ask.aria')}
      className={`pointer-events-auto fixed inset-x-0 bottom-6 z-40 mx-auto hidden w-[min(560px,calc(100%-2rem))] items-center gap-3 rounded-full border border-white/10 bg-black/55 p-2 pl-2.5 shadow-2xl backdrop-blur-xl md:flex md:bottom-8 ${className ?? ''}`}
    >
      {avatarSrc ? (
        <img
          src={avatarSrc}
          alt={t('case.ask.avatarAlt')}
          className="size-9 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[12px] font-semibold text-white"
        >
          JA
        </span>
      )}

      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-white/50 focus:outline-none"
      />

      <button
        type="submit"
        aria-label={t('case.ask.send')}
        disabled={!value.trim()}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-black shadow transition-opacity disabled:opacity-30"
      >
        <ArrowUp className="size-4" strokeWidth={2} aria-hidden />
      </button>
    </form>
  );
}
