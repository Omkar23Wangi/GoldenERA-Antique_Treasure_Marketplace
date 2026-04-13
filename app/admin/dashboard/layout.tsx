"use client";

import { useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUserData, clearUserData } from '../../../lib/auth';

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    fetchOrderCount();

    // Refresh admin orders every 10 seconds
    const interval = setInterval(fetchOrderCount, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrderCount = async () => {
    try {
      const response = await fetch('/api/admin-orders');
      const data = await response.json();
      if (response.ok && data.orders) {
        // Only show count for pending orders as requested
        const pendingOrders = data.orders.filter((order: any) => order.status === 'pending');
        setOrderCount(pendingOrders.length);
      }
    } catch (error) {
      console.error('Failed to fetch admin order count:', error);
    }
  };

  const handleBellClick = () => {
    router.push('/admin/dashboard/orders');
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

  // Admin Route Protection
  useEffect(() => {
    const data = getUserData();
    if (!data || data.email !== 'admin@goldenera.org') {
      router.replace('/login');
    }
  }, [router]);

  const handleLogout = () => {
    // Clear user session data
    clearUserData();
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-amber-600/80 text-white transition-all duration-300 ease-in-out fixed md:relative h-full z-40 ${isMobile
          ? sidebarOpen
            ? 'translate-x-0 w-64'
            : '-translate-x-full w-64'
          : sidebarOpen
            ? 'w-64 translate-x-0'
            : 'w-20 translate-x-0'
          }`}
        style={{
          backgroundImage: 'url("/side.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply"
        }}
      >
        {/* Black overlay */}
        <div className="absolute inset-0 bg-black/30 z-0"></div>

        <div className="flex flex-col h-full relative z-10">
          {/* Sidebar Header */}
          <div className={`flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'} px-4 py-5 border-b border-amber-800/50`}>
            {sidebarOpen ? (
              <div className="flex items-center gap-3">
                <Link href="/admin/dashboard" className="block">
                  <img src="/logo.png" alt="Golden Era Logo" className="h-[65px] w-auto object-contain" />
                </Link>
              </div>
            ) : (
              <Link href="/admin/dashboard" className="block">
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
                href="/admin/dashboard"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/admin/dashboard' || pathname === '/admin/dashboard/'
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                {sidebarOpen && <span className="ml-4">Dashboard</span>}
              </Link>

              <Link
                href="/admin/dashboard/orders"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/admin/dashboard/orders' || pathname.startsWith('/admin/dashboard/orders')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {sidebarOpen && <span className="ml-4">Orders</span>}
              </Link>

              <Link
                href="/admin/dashboard/products"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/admin/dashboard/products' || pathname.startsWith('/admin/dashboard/products')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                {sidebarOpen && <span className="ml-4">Products</span>}
              </Link>

              <Link
                href="/admin/dashboard/reports"
                className={`flex items-center px-4 py-3 transition-colors ${pathname === '/admin/dashboard/reports' || pathname.startsWith('/admin/dashboard/reports')
                  ? 'bg-amber-700 border-l-4 border-amber-300'
                  : 'text-white hover:bg-amber-800'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {sidebarOpen && <span className="ml-4">Reports</span>}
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
              <h1 className="text-base md:text-xl font-bold text-amber-900 truncate">Jiōrna ābrar</h1>
            </div>

            <div className="flex items-center space-x-2 md:space-x-4 flex-shrink-0">
              <button
                onClick={handleBellClick}
                className="p-2 rounded-full text-amber-900 hover:bg-amber-100 relative"
                aria-label="View notifications"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {orderCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-4 w-4 md:h-5 md:w-5 items-center justify-center rounded-full bg-red-600 text-[10px] md:text-xs font-bold text-white shadow-sm ring-2 ring-white z-20">
                    {orderCount}
                  </span>
                )}
              </button>

              <div className="flex items-center">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm md:text-base">
                  A
                </div>
                {sidebarOpen && !isMobile && (
                  <div className="ml-3 hidden md:block">
                    <p className="text-sm font-medium text-gray-700">Admin User</p>
                    <p className="text-xs text-gray-500">admin@goldenera.org</p>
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
              © {new Date().getFullYear()} GoldenEra Admin Panel. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-2 md:mt-0">
              <a href="#" className="text-gray-500 hover:text-amber-700 text-sm">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-amber-700 text-sm">Terms of Service</a>
              <a href="#" className="text-gray-500 hover:text-amber-700 text-sm">Contact Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}