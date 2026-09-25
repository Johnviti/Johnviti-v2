import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

/**
 * Navegação lateral do case (desktop) — traço por seção, mais largo na seção
 * ativa. A seção ativa é detectada por IntersectionObserver contra os `id`
 * das seções passadas em `items`; a lista continua sendo links âncora, então
 * funciona sem JavaScript e com teclado.
 */
export type CaseSectionNavItem = { id: string; label: string };

export default function CaseSectionNav({ items }: { items: CaseSectionNavItem[] }) {
  const { t } = useI18n();
  const [active, setActive] = useState(items[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = items
      .map((it) => document.getElementById(it.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label={t('case.nav.aria')}
      className="pointer-events-none fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 xl:block md:left-10"
    >
      <ul ref={listRef} className="pointer-events-auto space-y-1">
        {items.map((it) => {
          const isActive = active === it.id;

          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={isActive ? 'true' : undefined}
                className="group flex items-center gap-3 py-1"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-px bg-ink transition-all duration-300',
                    isActive ? 'w-8 opacity-100' : 'w-4 opacity-30 group-hover:w-6 group-hover:opacity-60',
                  )}
                />
                <span
                  className={cn(
                    'text-[11px] uppercase tracking-[0.14em] text-ink transition-opacity duration-300',
                    isActive
                      ? 'opacity-100'
                      : 'opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70',
                  )}
                >
                  {it.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
