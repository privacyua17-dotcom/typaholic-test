export function sanitizeRoomCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length < 4 || cleaned.length > 6) return null;
  return cleaned;
}

export function getRoomCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return sanitizeRoomCode(params.get('room'));
}

export function buildRoomShareUrl(roomCode: string, customBaseOrigin?: string): string {
  const code = sanitizeRoomCode(roomCode) || roomCode.trim().toUpperCase();
  if (typeof window === 'undefined') {
    return customBaseOrigin ? `${customBaseOrigin.replace(/\/+$/, '')}/?room=${code}` : `/?room=${code}`;
  }
  const base = (customBaseOrigin || window.location.origin).replace(/\/+$/, '');
  return `${base}/?room=${encodeURIComponent(code)}`;
}

export function clearRoomCodeFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  } catch {
    // ignore URL manipulation issues inside sandboxed iframes
  }
}

export function isLanLocalAddress(originOrHost?: string): boolean {
  const host =
    originOrHost || (typeof window !== 'undefined' ? window.location.hostname : '');
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('192.168.') ||
    host.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}
