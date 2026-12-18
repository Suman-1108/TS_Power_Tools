import { Outlet } from 'react-router-dom';
import { FloatingWhatsApp } from '@/components/common';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8F4] text-[#05271D]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
