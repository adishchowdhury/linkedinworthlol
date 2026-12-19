import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from './providers';
import ShaderBG from '@/components/ui/shader-bg';

export const metadata: Metadata = {
  title: 'LinkedInWorth — What\'s your profile worth?',
  description: 'Drop your LinkedIn URL. Get your career signal score, a collectible card, and join the leaderboard.',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ShaderBG />
        <div className="relative z-10 flex flex-col min-h-screen">
          <AppProvider>{children}</AppProvider>
        </div>
      </body>
    </html>
  );
}
