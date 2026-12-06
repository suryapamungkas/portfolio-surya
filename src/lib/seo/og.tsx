import { ImageResponse } from 'next/og';
import { siteConfig } from '@/content/site.config';

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

interface OgCardOptions {
  eyebrow: string;
  title: string;
  subtitle?: string;
  coverSrc?: string;
}

/**
 * Renders a consistent 1200x630 Quiet Signal social preview image for any route.
 */
export function renderOgCard({ eyebrow, title, subtitle, coverSrc }: OgCardOptions): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#030303',
        color: '#ece9e2',
        padding: '64px',
        backgroundImage: 'radial-gradient(rgb(236 233 226 / 0.14) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        border: '1px solid rgb(236 233 226 / 0.12)',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '999px',
              backgroundColor: '#c8ff4a',
            }}
          />
          <span
            style={{
              fontSize: 22,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#9a978f',
            }}
          >
            {eyebrow}
          </span>
        </div>
        <span style={{ fontSize: 22, color: '#9a978f' }}>SP // QUIET SIGNAL</span>
      </div>

      <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
          <div
            style={{
              fontSize: title.length > 34 ? 62 : 76,
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              color: '#ece9e2',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 28, lineHeight: 1.35, color: '#9a978f', maxWidth: '860px' }}>
            {subtitle ?? siteConfig.role}
          </div>
        </div>

        {coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori ImageResponse requires native <img> elements
          <img
            src={coverSrc}
            alt=""
            width={320}
            height={200}
            style={{
              borderRadius: '12px',
              border: '1px solid rgb(236 233 226 / 0.2)',
              objectFit: 'cover',
            }}
          />
        ) : null}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgb(236 233 226 / 0.12)',
          paddingTop: '24px',
          fontSize: 22,
          color: '#9a978f',
        }}
      >
        <span>{siteConfig.name}</span>
        <span style={{ color: '#c8ff4a' }}>{siteConfig.role}</span>
      </div>
    </div>,
    { ...OG_SIZE },
  );
}
