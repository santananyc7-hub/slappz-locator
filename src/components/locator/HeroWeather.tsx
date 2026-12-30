import type { SceneWeather } from '@/lib/scene';

/**
 * Live weather drawn over the hero frame.
 *
 * CSS and one inline SVG, no canvas and no library. The whole layer is a few hundred bytes
 * and costs no JavaScript, which is the only way a decorative effect earns a place on the
 * one screen the five-second bar is measured against (CLAUDE.md § PERFORMANCE).
 *
 * It is a SERVER component on purpose: the condition is resolved on the server with the
 * frame, so the right layer is in the first HTML rather than appearing a moment later.
 *
 * Everything here sits under `motion-safe:`, so a visitor who asks for reduced motion gets
 * the weather's colour and density with none of its movement — fog and overcast still read,
 * rain and snow simply stop falling.
 */
export function HeroWeather({ weather }: { weather: SceneWeather }) {
  if (weather === 'clear') return null;

  if (weather === 'fog') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 motion-safe:animate-[slappz-haze_18s_ease-in-out_infinite_alternate]"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 70%, rgba(150,160,175,0.34) 0%, rgba(150,160,175,0.16) 45%, rgba(150,160,175,0) 80%)',
        }}
      />
    );
  }

  if (weather === 'cloud') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(120,130,145,0.22) 0%, rgba(120,130,145,0.06) 55%, rgba(120,130,145,0) 100%)',
        }}
      />
    );
  }

  if (weather === 'snow') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-x-0 -top-full h-[200%] opacity-70 motion-safe:animate-[slappz-fall_14s_linear_infinite]"
          style={{
            backgroundImage: [
              'radial-gradient(2px 2px at 12% 8%, #fff 50%, transparent 52%)',
              'radial-gradient(2px 2px at 34% 22%, #fff 50%, transparent 52%)',
              'radial-gradient(3px 3px at 58% 12%, #fff 50%, transparent 52%)',
              'radial-gradient(2px 2px at 77% 30%, #fff 50%, transparent 52%)',
              'radial-gradient(2px 2px at 91% 17%, #fff 50%, transparent 52%)',
              'radial-gradient(2px 2px at 22% 41%, #fff 50%, transparent 52%)',
              'radial-gradient(3px 3px at 66% 46%, #fff 50%, transparent 52%)',
              'radial-gradient(2px 2px at 45% 36%, #fff 50%, transparent 52%)',
            ].join(','),
            backgroundSize: '100% 50%',
          }}
        />
      </div>
    );
  }

  // rain and storm share the streaks; storm adds a slow sheet-lightning wash on top.
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-x-0 -top-full h-[200%] opacity-45 motion-safe:animate-[slappz-fall_900ms_linear_infinite]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(104deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 1px, transparent 1px, transparent 9px)',
          backgroundSize: '100% 50%',
        }}
      />
      {weather === 'storm' && (
        <div
          className="absolute inset-0 motion-safe:animate-[slappz-flash_11s_ease-out_infinite]"
          style={{ background: 'rgba(214,226,255,0.5)', opacity: 0 }}
        />
      )}
    </div>
  );
}
