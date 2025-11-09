const denverDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Denver',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const denverDateTimeFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Denver',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function getDenverDateKey(date: Date = new Date()) {
  return denverDateFormatter.format(date);
}

export function getDenverDateTime(date: Date = new Date()) {
  return denverDateTimeFormatter.format(date);
}

export function secondsBetween(start: number, end: number = Date.now()) {
  return Math.max(0, Math.floor((end - start) / 1000));
}

export function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}`;
}

export type SessionTimer = {
  start: () => void;
  stop: () => void;
  reset: () => void;
  getElapsed: () => number;
};

export function createSessionTimer(onTick?: (seconds: number) => void) {
  let startedAt: number | null = null;
  let interval: ReturnType<typeof setInterval> | null = null;
  let elapsed = 0;

  const tick = () => {
    if (startedAt == null) {
      return;
    }
    elapsed = secondsBetween(startedAt);
    onTick?.(elapsed);
  };

  return {
    start() {
      if (startedAt != null) {
        return;
      }
      startedAt = Date.now();
      interval = setInterval(tick, 1000);
    },
    stop() {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      if (startedAt != null) {
        elapsed = secondsBetween(startedAt);
        startedAt = null;
      }
    },
    reset() {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      startedAt = null;
      elapsed = 0;
      onTick?.(elapsed);
    },
    getElapsed() {
      return elapsed;
    },
  } satisfies SessionTimer;
}
