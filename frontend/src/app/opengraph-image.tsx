import { ImageResponse } from 'next/og';

export const alt = 'Bite: watch the dish before you chase it';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#D92B3F',
          color: '#fff',
          padding: 80,
        }}
      >
        <div style={{ display: 'flex', fontSize: 56, fontWeight: 700 }}>Bite</div>
        <div style={{ display: 'flex', maxWidth: 900, fontSize: 96, fontWeight: 700, lineHeight: 1.02 }}>
          Watch the dish before you chase it.
        </div>
      </div>
    ),
    size,
  );
}
