'use client';

import { useState, type ReactElement, type ReactNode } from 'react';
import { ChevronDown, Clock3, Globe, Instagram, Mail, Phone } from 'lucide-react';
import { WEEKDAYS, readHours, type WeekHours, type WeekdayKey } from '@/lib/restaurant/profile';

const BY_INDEX: WeekdayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function clock(value: string) {
  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const twelve = hour % 12 || 12;
  return minute === 0 ? `${twelve} ${suffix}` : `${twelve}:${String(minute).padStart(2, '0')} ${suffix}`;
}

function span(row: WeekHours[WeekdayKey]) {
  if (row.closed) return 'Closed';
  return `${clock(row.open)} – ${clock(row.close)}`;
}

function digits(value: string) {
  return value.replace(/\D/g, '');
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/12 bg-black/[0.03] text-current/80 no-underline transition hover:bg-black/[0.06] hover:text-current"
    >
      {children}
    </a>
  );
}

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function MenuPlaceDetails({
  phone,
  whatsapp,
  email,
  website,
  instagram,
  hours,
  muted,
}: {
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  hours?: unknown;
  muted: string;
}) {
  const [open, setOpen] = useState(false);
  const week = hours ? readHours(hours) : null;
  const call = phone?.trim() || '';
  const chat = whatsapp?.trim() || '';
  const mail = email?.trim() || '';
  const site = website?.trim() || '';
  const handle = instagram?.trim().replace(/^@/, '') || '';
  const siteHref = site && !/^https?:\/\//i.test(site) ? `https://${site}` : site;
  const links = [
    call
      ? { key: 'phone', href: `tel:${call.replace(/\s/g, '')}`, label: `Call ${call}`, icon: <Phone className="h-4 w-4" strokeWidth={1.75} /> }
      : null,
    chat
      ? { key: 'whatsapp', href: `https://wa.me/${digits(chat)}`, label: `WhatsApp ${chat}`, icon: <WhatsAppGlyph /> }
      : null,
    mail
      ? { key: 'email', href: `mailto:${mail}`, label: `Email ${mail}`, icon: <Mail className="h-4 w-4" strokeWidth={1.75} /> }
      : null,
    siteHref
      ? { key: 'website', href: siteHref, label: 'Website', icon: <Globe className="h-4 w-4" strokeWidth={1.75} /> }
      : null,
    handle
      ? {
          key: 'instagram',
          href: `https://instagram.com/${encodeURIComponent(handle)}`,
          label: `Instagram @${handle}`,
          icon: <Instagram className="h-4 w-4" strokeWidth={1.75} />,
        }
      : null,
  ].filter((link): link is { key: string; href: string; label: string; icon: ReactElement } => link !== null);
  if (!week && links.length === 0) return null;

  const today = BY_INDEX[new Date().getDay()];
  const todayRow = week ? week[today] : null;
  const todayLine = todayRow
    ? todayRow.closed
      ? 'Closed today'
      : `Open today · ${span(todayRow)}`
    : '';

  return (
    <div className="mt-4 w-full border-t border-current/10 pt-3.5 text-left">
      {week && todayRow ? (
        <div>
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-none bg-transparent p-0 text-left"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-current/12 bg-black/[0.03]">
              <Clock3 className="h-4 w-4 opacity-70" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] opacity-55">Hours</span>
              <span className="mt-0.5 block text-[13px] font-semibold leading-snug">{todayLine}</span>
            </span>
            <span className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold ${muted}`}>
              {open ? 'Hide' : 'Week'}
              <ChevronDown className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {open ? (
            <ul className="mt-3 space-y-1.5 rounded-xl border border-current/8 bg-black/[0.02] px-3 py-2.5">
              {WEEKDAYS.map((day) => {
                const row = week[day.key];
                const current = day.key === today;
                return (
                  <li
                    key={day.key}
                    className={`flex items-baseline justify-between gap-3 text-[13px] ${
                      current ? 'font-semibold' : muted
                    }`}
                  >
                    <span>
                      {day.label}
                      {current ? ' · today' : ''}
                    </span>
                    <span className="whitespace-nowrap tabular-nums">{span(row)}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}
      {links.length > 0 ? (
        <div className={`flex flex-wrap items-center gap-2 ${week ? 'mt-3.5' : ''}`}>
          {links.map((link) => (
            <IconLink key={link.key} href={link.href} label={link.label}>
              {link.icon}
            </IconLink>
          ))}
        </div>
      ) : null}
    </div>
  );
}
