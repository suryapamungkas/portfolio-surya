export interface TimeBridgeSnapshot {
  ownerTime: string;
  ownerZoneAbbr: string;
  offsetLabel: string;
}

/**
 * Returns UTC offset in whole minutes for a given instant in an IANA timezone.
 */
export function getTimeZoneOffsetMinutes(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const map = new Map<string, string>();
  for (const part of parts) {
    if (part.type !== 'literal') {
      map.set(part.type, part.value);
    }
  }

  const year = Number(map.get('year'));
  const month = Number(map.get('month'));
  const day = Number(map.get('day'));
  const hour = Number(map.get('hour'));
  const minute = Number(map.get('minute'));
  const second = Number(map.get('second'));

  const utcEquivalent = Date.UTC(year, month - 1, day, hour, minute, second);
  const actualUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );

  return Math.round((utcEquivalent - actualUtc) / 60_000);
}

/**
 * Formats a human-readable offset label comparing the visitor timezone to the owner's timezone.
 */
export function formatOffsetDifference(diffMinutes: number): string {
  if (diffMinutes === 0) {
    return 'We are in the same time zone';
  }
  const absMinutes = Math.abs(diffMinutes);
  const hours = Math.floor(absMinutes / 60);
  const mins = absMinutes % 60;
  const duration = mins === 0 ? `${hours} h` : `${hours} h ${mins} m`;
  return diffMinutes > 0 ? `You are ${duration} ahead of me` : `You are ${duration} behind me`;
}

/**
 * Computes the formatted owner time, short timezone abbreviation, and visitor offset text.
 */
export function computeTimeBridge(
  ownerTimeZone: string,
  visitorTimeZone: string | undefined,
  now: Date = new Date(),
): TimeBridgeSnapshot {
  const ownerTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: ownerTimeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const tzParts = new Intl.DateTimeFormat('en-US', {
    timeZone: ownerTimeZone,
    timeZoneName: 'short',
  }).formatToParts(now);

  const ownerZoneAbbr =
    tzParts.find((part) => part.type === 'timeZoneName')?.value ?? ownerTimeZone;

  let offsetLabel = 'Compare against local time';
  if (visitorTimeZone) {
    try {
      const ownerOffset = getTimeZoneOffsetMinutes(ownerTimeZone, now);
      const visitorOffset = getTimeZoneOffsetMinutes(visitorTimeZone, now);
      offsetLabel = formatOffsetDifference(visitorOffset - ownerOffset);
    } catch {
      offsetLabel = 'Compare against local time';
    }
  }

  return {
    ownerTime,
    ownerZoneAbbr,
    offsetLabel,
  };
}

/**
 * Returns milliseconds remaining until the next whole minute boundary plus a tiny buffer.
 */
export function msUntilNextMinute(now: Date = new Date()): number {
  const elapsed = now.getSeconds() * 1000 + now.getMilliseconds();
  return Math.max(250, 60_000 - elapsed + 50);
}
