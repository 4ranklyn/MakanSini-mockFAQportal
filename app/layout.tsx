import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'My Google AI Studio App',
  description: 'My Google AI Studio App',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                let originalFetch = window.fetch;
                Object.defineProperty(window, 'fetch', {
                  get() { return originalFetch; },
                  set(value) { originalFetch = value; },
                  configurable: true,
                  enumerable: true
                });
              } catch (e) {
                console.warn("Safeguard window.fetch definition bypassed", e);
              }
            `
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
