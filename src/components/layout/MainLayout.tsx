import React, { ReactNode } from 'react';
import Navbar from './Navbar';         // النافبار الخاص بالزوار (Sign In/Get Started)
import TopNavbar from './TopNavbar';   // النافبار الخاص بالمستخدم (Profile/Logout)
import Footer from './Footer';
import useAuth from '../../hooks/useAuth'; // الهوك الخاص بحالتك

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user } = useAuth(); // استخراج حالة المستخدم

  return (
    <div className="min-h-screen flex flex-col bg-[#030712] text-white">
      {/* التبديل الذكي */}
      {user ? (
        <TopNavbar /> // يظهر للمسجل دخوله فقط
      ) : (
        <Navbar />    // يظهر للزوار فقط
      )}
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
      
      <Footer />
    </div>
  );
}