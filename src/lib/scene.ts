/**
 * LIVE HERO SCENE
 * ===============
 *
 * The homepage hero is a New York street. This makes it the New York street it is RIGHT NOW:
 * the frame changes with the time of day in the city, and a weather layer is drawn over it
 * from live conditions.
 *
 * Three decisions worth keeping:
 *
 * 1. IT IS RESOLVED ON THE SERVER, not in the browser. The hero image is the largest thing
 *    on the page and the thing the five-second bar is measured against (CLAUDE.md §
 *    MOBILE-FIRST). Choosing it client-side would mean either holding the hero back until a
 *    fetch returns, or painting the wrong one and swapping it — a visible flash on the one
 *    element that must not flash. Resolved here, the correct `<picture>` is already in the
 *    HTML, and it costs the browser nothing.
 *
 * 2. IT IS NEW YORK'S CLOCK, NOT THE VISITOR'S. Someone opening this in London at 2am is
 *    looking at a photograph of Queens, and Queens is in the afternoon. The scene follows
 *    the city it depicts. That also means every visitor gets the same answer, so one cached
 *    fetch serves all of them.
 *
 * 3. IT FAILS TO NIGHT, SILENTLY. Open-Meteo is free and needs no key, which is why it was
 *    chosen (CLAUDE.md § Stack — no API keys), but a weather API is still a dependency the
 *    hero must not be hostage to. Every failure path returns the clear-night scene the site
 *    shipped with. A hero that renders the wrong weather is a small cosmetic miss; a hero
 *    that renders nothing is a broken homepage.
 */

/** Queens — the brand's home base, and the borough the hero depicts. */
const LAT = 40.7282;
const LON = -73.7949;
const TZ = 'America/New_York';

/** How long a cached answer stands. Four refreshes an hour tracks dusk closely enough. */
export const SCENE_REVALIDATE_SECONDS = 900;

export type ScenePhase = 'day' | 'golden' | 'night';
export type SceneWeather = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';

export type Scene = {
  phase: ScenePhase;
  weather: SceneWeather;
  /** True when the live lookup worked. False means this is the fallback. */
  live: boolean;
};

export const DEFAULT_SCENE: Scene = { phase: 'night', weather: 'clear', live: false };

/**
 * WMO weather codes, as Open-Meteo returns them, collapsed to what the hero can actually
 * draw. Anything unrecognised falls to 'clear' rather than inventing a condition.
 */
function toWeather(code: number): SceneWeather {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  return 'clear';
}

/**
 * Golden hour is drawn generously — an hour either side of the sun crossing — because the
 * frame it selects is the one that flatters the scene most, and because a 15-minute cache
 * should not be able to skip over it.
 */
function toPhase(nowMs: number, sunriseMs: number, sunsetMs: number): ScenePhase {
  const HOUR = 60 * 60 * 1000;
  if (Math.abs(nowMs - sunriseMs) <= HOUR) return 'golden';
  if (Math.abs(nowMs - sunsetMs) <= HOUR) return 'golden';
  if (nowMs > sunriseMs && nowMs < sunsetMs) return 'day';
  return 'night';
}

/** Open-Meteo returns local wall-clock strings with no offset; read them as that wall clock. */
function parseLocal(value: string): number {
  return new Date(`${value}:00`).getTime();
}

const PHASES: ScenePhase[] = ['day', 'golden', 'night'];
const WEATHERS: SceneWeather[] = ['clear', 'cloud', 'fog', 'rain', 'snow', 'storm'];

/**
 * DEVELOPMENT ONLY — `?scene=golden&sky=rain` forces a combination so every branch can be
 * looked at without waiting for the weather to oblige.
 *
 * Guarded on NODE_ENV rather than trusted to being an obscure parameter: in production this
 * returns null whatever the query string says, because a hero that can be told to show the
 * wrong city is a hero that can be screenshotted showing the wrong city.
 */
export function devSceneOverride(params: Record<string, string | string[] | undefined>): Scene | null {
  if (process.env.NODE_ENV === 'production') return null;
  const read = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const phase = read(params.scene);
  const weather = read(params.sky);
  if (!phase && !weather) return null;
  return {
    phase: PHASES.includes(phase as ScenePhase) ? (phase as ScenePhase) : 'night',
    weather: WEATHERS.includes(weather as SceneWeather) ? (weather as SceneWeather) : 'clear',
    live: false,
  };
}

export async function getScene(): Promise<Scene> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&current=weather_code&daily=sunrise,sunset&timezone=${encodeURIComponent(TZ)}&forecast_days=1`;

  try {
    const res = await fetch(url, {
      next: { revalidate: SCENE_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return DEFAULT_SCENE;

    const data = (await res.json()) as {
      current?: { time?: string; weather_code?: number };
      daily?: { sunrise?: string[]; sunset?: string[] };
    };

    const nowIso = data.current?.time;
    const sunrise = data.daily?.sunrise?.[0];
    const sunset = data.daily?.sunset?.[0];
    const code = data.current?.weather_code;

    if (!nowIso || !sunrise || !sunset || typeof code !== 'number') return DEFAULT_SCENE;

    const now = parseLocal(nowIso);
    const up = parseLocal(sunrise);
    const down = parseLocal(sunset);
    if (!Number.isFinite(now) || !Number.isFinite(up) || !Number.isFinite(down)) {
      return DEFAULT_SCENE;
    }

    return { phase: toPhase(now, up, down), weather: toWeather(code), live: true };
  } catch {
    // Network error, timeout, bad JSON — the hero still renders, as night.
    return DEFAULT_SCENE;
  }
}

/**
 * The hero frame for a phase: landscape, portrait, and the phone cut.
 *
 * `phone` is the WIDE frame set across the top of a tall canvas with the street carried on
 * below it (scripts/build-hero-phone-cut.mjs). The Run 02 cover uses it so the truck and the
 * train sit in a clear band above the headline instead of behind the tubes; see HeroScene's
 * `phone="band"`. `tall` is the separate portrait generation the plain locator hero uses.
 *
 * Night is the frame the site shipped with. Day and golden are the same scene regenerated at
 * those times, so the camera, the truck and the street do not jump between phases — only the
 * light does.
 *
 * The ambient video loop exists for NIGHT ONLY, because it was generated from the night
 * still. Playing it over a day frame would cross-fade one time of day into another, which is
 * exactly the mismatch that retired the previous loop. `HeroVideo` is rendered only when the
 * phase is night; do not loosen that without generating loops for the other frames.
 */
export const SCENE_FRAMES: Record<ScenePhase, { wide: string; tall: string; phone: string }> = {
  night: {
    wide: '/brand/slappz/campaign/hero-ssr-low-night.webp',
    tall: '/brand/slappz/campaign/hero-ssr-low-night-tall.webp',
    phone: '/brand/slappz/campaign/hero-ssr-low-night-phone.webp',
  },
  golden: {
    wide: '/brand/slappz/campaign/hero-ssr-low-golden.webp',
    tall: '/brand/slappz/campaign/hero-ssr-low-golden-tall.webp',
    phone: '/brand/slappz/campaign/hero-ssr-low-golden-phone.webp',
  },
  day: {
    wide: '/brand/slappz/campaign/hero-ssr-low-day.webp',
    tall: '/brand/slappz/campaign/hero-ssr-low-day-tall.webp',
    phone: '/brand/slappz/campaign/hero-ssr-low-day-phone.webp',
  },
};
