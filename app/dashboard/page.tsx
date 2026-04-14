"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { antiqueItems } from './all-items/itemsData';
import { formatCurrency } from '../../lib/utils';
import { getUserData } from '../../lib/auth';
import { isItemPurchased } from '../../lib/userPurchases';
import { Skeleton, ProductCardSkeleton } from '../../components/Skeleton';

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [soldOutStatus, setSoldOutStatus] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  // Dynamic state for features and orders
  const [featuredItems, setFeaturedItems] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    document.title = "Dashboard | Golden ERA";
  }, []);

  // Get current user data and check sold out status
  useEffect(() => {
    const loadUserData = async () => {
      const userData = getUserData();
      setCurrentUser(userData);

      if (userData) {
        // Check which items are sold out globally
        const status: Record<string, boolean> = {};
        for (const item of antiqueItems) {
          status[item.id] = await isItemPurchased(item.id);
        }
        setSoldOutStatus(status);

        // Dynamically select available random items
        const availableItems = antiqueItems.filter(item => !status[item.id]);
        const shuffled = availableItems.sort(() => 0.5 - Math.random());
        setFeaturedItems(shuffled.slice(0, 4));

        // Fetch user's actual recent orders
        try {
          const response = await fetch(`/api/user-orders?userId=${userData.id}`);
          if (response.ok) {
            const { orders } = await response.json();
            // Sort by latest first if necessary and slice top 3
            const sorted = orders.sort((a: any, b: any) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());
            setRecentOrders(sorted.slice(0, 3));
          }
        } catch (error) {
          console.error("Failed to fetch recent orders", error);
        }
      } else {
        // fallback for unauthenticated
        const shuffled = [...antiqueItems].sort(() => 0.5 - Math.random());
        setFeaturedItems(shuffled.slice(0, 4));
      }
      setLoading(false);
    };

    loadUserData();
  }, []);

  if (loading) {
    return (
      <div className="bg-amber-50 min-h-full">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center p-4 border border-gray-100 rounded-lg">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="ml-4 flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 min-h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-amber-900">Welcome to GoldenEra</h1>
        <p className="text-gray-600 mt-2">Discover our curated collection of antique treasures</p>
      </div>

      {/* Featured Items */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-amber-900">Featured Antiques</h2>
          <Link href="/dashboard/all-items" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
            View All Collection
          </Link>
        </div>

        {featuredItems.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No specific antiques available right now. Please explore our full collection!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredItems.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                isSold={soldOutStatus[item.id] || false}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-amber-900">Recent Activity</h2>
          <Link href="/dashboard/my-orders" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
            View All
          </Link>
        </div>

        <div className="space-y-4">
          {recentOrders.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-gray-500">You haven't made any purchases recently.</p>
              <Link href="/dashboard/all-items" className="text-amber-600 font-medium inline-block mt-2">Explore Antiques</Link>
            </div>
          ) : (
            recentOrders.map((order) => (
              <div key={order._id} className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-amber-50 transition-colors">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                  {order.status === 'cancelled' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : order.status === 'shipped' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  ) : order.status === 'delivered' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="font-medium text-gray-900 flex items-center gap-2">
                    {order.items && order.items.length > 0
                      ? `${order.items[0].name}${order.items.length > 1 ? ` (+${order.items.length - 1} more)` : ''}`
                      : `Order #${order._id.substring(0, 8).toUpperCase()}`}
                    <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                      }`}>
                      {order.status}
                    </span>
                  </h3>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt || order.date).toLocaleDateString()} at {new Date(order.createdAt || order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="text-sm font-medium text-amber-700">
                  {formatCurrency(order.totalAmount || order.total || 0)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Separate component for the product card to handle local state more cleanly
function ProductCard({ item, isSold }: { item: any; isSold: boolean }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      key={item.id}
      className="bg-amber-50 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group relative flex flex-col h-full"
    >
      <div className="relative aspect-video overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to placeholder if image doesn't load
            const target = e.target as HTMLImageElement;
            target.src = "/images/placeholder.jpg";
          }}
        />
        {isSold && (
          <motion.div
            initial={false}
            animate={{ height: isHovered ? '100%' : 44 }}
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-red-700/80 flex items-center justify-center z-10 overflow-hidden"
          >
            <span className="text-white text-lg font-bold tracking-[0.2em] text-center block whitespace-nowrap">
              SOLD OUT
            </span>
          </motion.div>
        )}
        {item.discount && (
          <span className="absolute top-2 right-2 bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded">
            {item.discount}% OFF
          </span>
        )}
      </div>

      {/* Make the entire card clickable */}
      <Link href={`/dashboard/item/${item.id}`} className="block flex-1 flex flex-col">
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-lg text-amber-900 line-clamp-1">{item.name}</h3>
              <p className="text-gray-600 text-sm mt-1">{item.era}</p>
            </div>
            {item.discount && (
              <span className="inline-block bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded">
                {item.discount}% OFF
              </span>
            )}
          </div>

          <p className="text-gray-700 mt-3 text-sm line-clamp-2">
            {item.description}
          </p>

          <div className="mt-auto pt-4 flex justify-between items-center">
            <div>
              <span className="text-lg font-bold text-amber-700">{formatCurrency(item.price)}</span>
              {item.discount && (
                <span className="block text-sm text-gray-500 line-through">
                  {formatCurrency(item.price * 100 / (100 - item.discount))}
                </span>
              )}
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-sm font-medium ${isSold
                ? 'bg-gray-300 text-gray-500'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
            >
              {isSold ? 'Sold Out' : 'View Details'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}