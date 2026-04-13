"use client";

import { useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUserData, clearUserData, getUserInitials } from '../../lib/auth';

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [userData, setUserDataState] = useState<{ id: string; name: string; email: string } | null>(null);

  // Load user data and fetch notifications
  useEffect(() => {
    const data = getUserData();
    if (!data) {
      router.replace('/login');
    } else {
      setUserDataState(data);
      fetchNotifications(data.id);

      // Refresh notifications every 10 seconds
      const interval = setInterval(() => fetchNotifications(data.id), 10000);
      return () => clearInterval(interval);
    }
  }, [router]);

  const fetchNotifications = async (userId: string) => {
    try {
      if (!userId) return;
      const response = await fetch(`/api/notifications?userId=${String(userId)}`);
      const data = await response.json();
      if (data.success) {
        setNotificationCount(data.count);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const handleBellClick = async () => {
    if (!userData?.id) return;

    // Redirect to orders
    router.push('/dashboard/my-orders');

    // Reset notification count in UI and DB
    if (notificationCount > 0) {
      setNotificationCount(0);
      try {
        await fetch('/api/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: userData.id }),
        });
      } catch (error) {
        console.error('Failed to reset notifications:', error);
      }
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Handle responsive behavior
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(true);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    // Clear user session data
    clearUserData();
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-amber-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-amber-700/40 text-white transition-all duration-300 ease-in-out fixed md:relative h-full z-40 ${isMobile
          ? sidebarOpen
            ? 'translate-x-0 w-64'
            : '-translate-x-full w-64'
          : sidebarOpen
            ? 'w-64 translate-x-0'
            : 'w-20 translate-x-0'
          }`}
        style={{
          backgroundImage: 'url("/bg3.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply"
        }}
      >
        {/* Black overlay */}
        <div className="absolute inset-0 bg-black/50 z-0"></div>

        <div className="flex flex-col h-full relative z-10">
          {/* Sidebar Header */}
          <div className={`flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'} px-4 py-5 border-b border-amber-800/50`}>
            {sidebarOpen ? (
              <div className="flex items-center gap-3">
                <Link href="/dashboard" className="block">
                  <img src="/logo.png" alt="Golden Era Logo" className="h-[65px] w-auto object-contain" />
                </Link>
              </div>
            ) : (
              <Link href="/dashboard" className="block">
                <img src="/glogo.png" alt="GE Logo" className="h-12 w-12 object-contain p-1" />
              </Link>
            )}
            {sidebarOpen && (
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-lg hover:bg-amber-800/50 transition-all duration-200 transform hover:scale-105"
                aria-label="Collapse sidebar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                </svg>
              </button>
            )}
          </div>

          {/* Sidebar Menu */}
          <div className="flex-1 overflow-y-auto py-4" onClick={isMobile ? toggleSidebar : undefined}>
            <nav>

              <Link
                href="/dashboard"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard'
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                {sidebarOpen && <span className="ml-4">Home</span>}
              </Link>

              <Link
                href="/dashboard/all-items"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/all-items' || pathname.startsWith('/dashboard/all-items') || pathname.startsWith('/dashboard/item')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                {sidebarOpen && <span className="ml-4">All Items</span>}
              </Link>

              <Link
                href="/dashboard/cart"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/cart' || pathname.startsWith('/dashboard/cart') || pathname === '/dashboard/checkout' || pathname.startsWith('/dashboard/checkout')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {sidebarOpen && <span className="ml-4">Cart</span>}
              </Link>

              <Link
                href="/dashboard/my-orders"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/my-orders' || pathname.startsWith('/dashboard/my-orders')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {sidebarOpen && <span className="ml-4">My Orders</span>}
              </Link>

              <Link
                href="/dashboard/wishlist"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/wishlist' || pathname.startsWith('/dashboard/wishlist')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-6 w-6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
                </svg>
                {sidebarOpen && <span className="ml-4">Wishlist</span>}
              </Link>



              <Link
                href="/dashboard/about-us"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/about-us' || pathname.startsWith('/dashboard/about-us')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {sidebarOpen && <span className="ml-4">About Us</span>}
              </Link>

              <Link
                href="/dashboard/contact-us"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/contact-us' || pathname.startsWith('/dashboard/contact-us')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {sidebarOpen && <span className="ml-4">Contact Us</span>}
              </Link>

              <Link
                href="/dashboard/profile"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/dashboard/profile' || pathname.startsWith('/dashboard/profile')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {sidebarOpen && <span className="ml-4">My Profile</span>}
              </Link>

            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-amber-800" onClick={isMobile ? toggleSidebar : undefined}>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-white hover:bg-amber-800 rounded-lg transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {sidebarOpen && <span className="ml-4">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Header */}
        <header className="bg-white shadow-sm z-10 sticky top-0">
          <div className="flex items-center justify-between p-3 md:p-4">
            <div className="flex items-center flex-1 min-w-0">
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-lg text-amber-900 hover:bg-amber-100 mr-2 md:mr-3 flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h3 className=" text-sm md:text-xl font-bold text-amber-900 ">Jiōrna se vestri</h3>
            </div>

            <div className="flex items-center space-x-2 md:space-x-4 flex-shrink-0">


              <div className="flex items-center cursor-pointer hover:opacity-90 transition-opacity" onClick={() => router.push('/dashboard/profile')}>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm md:text-base">
                  {userData ? getUserInitials(userData.name) : 'U'}
                </div>
                {sidebarOpen && !isMobile && userData && (
                  <div className="ml-3 hidden md:block">
                    <p className="text-sm font-medium text-gray-700">{userData.name}</p>
                    <p className="text-xs text-gray-500">{userData.email}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t py-4 px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} GoldenEra. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-2 md:mt-0">
              <Link href="/dashboard/about-us" className="text-gray-500 hover:text-amber-700 text-sm">About Us</Link>
              <Link href="/dashboard/contact-us" className="text-gray-500 hover:text-amber-700 text-sm">Contact Us</Link>
              <Link href="/dashboard/profile" className="text-gray-500 hover:text-amber-700 text-sm">Privacy Policy</Link>
              <a href="#" className="text-gray-500 hover:text-amber-700 text-sm">Terms of Service</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}