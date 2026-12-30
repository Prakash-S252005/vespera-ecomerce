import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { TopAnnouncementBar } from '../components/TopAnnouncementBar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#232220]">
      <TopAnnouncementBar />
      <Header />
      <main key={pathname} className="flex-1 animate-page-enter">
        {children}
      </main>
      <Footer />
    </div>
  );
}
