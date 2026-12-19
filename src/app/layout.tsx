import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from './providers';

export const metadata: Metadata = {
  title: 'LinkedInWorth — See your career in a new light',
  description: 'Turn your professional profile into an explainable career-readiness score, market benchmark, and actionable improvements.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
