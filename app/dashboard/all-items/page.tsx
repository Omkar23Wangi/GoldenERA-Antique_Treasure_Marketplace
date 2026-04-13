"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { antiqueItems } from './itemsData';
import { formatCurrency } from '../../../lib/utils';
import { useCart } from '../../../lib/cartContext';
import { getUserData } from '../../../lib/auth';
import { isItemPurchased } from '../../../lib/userPurchases'; // Changed import
import { fetchWishlist, addToWishlist, removeFromWishlist } from '../../../lib/wishlistService';
import { Skeleton, ProductCardSkeleton } from '../../../components/Skeleton';
import { usePopup } from '@/lib/PopupContext';

export default function AllItemsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [soldOutStatus, setSoldOutStatus] = useState<Record<string, boolean>>({}); // Changed to Record<string, boolean>
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<string | null>(null);
  const [cartLoading, setCartLoading] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { cartItems, addToCart } = useCart();
  const { showAlert } = usePopup();

  useEffect(() => {
    document.title = "All Items | Golden ERA";
  }, []);

  // Load products from database
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();

      if (data.success && data.products.length > 0) {
        setProducts(data.products);
      } else {
        // Fallback to static data if database is empty
        setProducts(antiqueItems);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      // Fallback to static data
      setProducts(antiqueItems);
    } finally {
      setIsLoading(false);
    }
  };

  // Get current user data
  useEffect(() => {
    const userData = getUserData();
    setCurrentUser(userData);
    // Load wishlist for user
    (async () => {
      if (userData?.id) {
        try {
          const ids = await fetchWishlist(userData.id);
          setWishlistedIds(ids);
        } catch (e) {
          console.error('Failed to load wishlist:', e);
        }
      } else {
        setWishlistedIds([]);
      }
    })();
  }, []);

  // Check sold out status for all items
  useEffect(() => {
    if (products.length === 0) return;

    const loadSoldOutStatus = async () => {
      try {
        const res = await fetch('/api/purchased-items', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const purchased = new Set<string>(data?.purchasedItemIds || []);

        const status: Record<string, boolean> = {};
        for (const item of products) {
          status[item.id] = purchased.has(item.id);
        }
        setSoldOutStatus(status);
      } catch (e) {
        console.error('Failed to fetch purchased items from API, falling back to per-item check:', e);
        const status: Record<string, boolean> = {};
        for (const item of products) {
          status[item.id] = await isItemPurchased(item.id);
        }
        setSoldOutStatus(status);
      }
    };

    loadSoldOutStatus();
  }, [products]);

  // Get unique categories
  const categories = ['all', ...new Set(products.map(item => item.category))];

  // Filter and sort items
  const filteredItems = products
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'era':
          return a.era.localeCompare(b.era);
        default:
          return 0;
      }
    });

  const isInCart = (itemId: string) => {
    return cartItems.some(item => item.id === itemId);
  };

  return (
    <div className="bg-amber-50 min-h-full">
      {isLoading ? (
        <>
          <div className="mb-8">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-amber-900">Our Collection</h1>
            <p className="text-gray-600 mt-2">Discover our curated collection of antique treasures</p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-6 md:mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {/* Search */}
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                  Search Items
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="search"
                    placeholder="Search by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by Category
                </label>
                <select
                  id="category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
                  Sort By
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                >
                  <option value="name">Name</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="era">Era</option>
                </select>
              </div>
            </div>
          </div>

          {/* Items Grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-12 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No items found</h3>
              <p className="mt-2 text-gray-500">
                Try adjusting your search or filter to find what you're looking for.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map(item => (
                <ProductCard
                  key={item.id}
                  item={item}
                  isSold={soldOutStatus[item.id] || false}
                  inCart={isInCart(item.id)}
                  currentUser={currentUser}
                  wishlistedIds={wishlistedIds}
                  setWishlistedIds={setWishlistedIds}
                  wishlistLoading={wishlistLoading}
                  setWishlistLoading={setWishlistLoading}
                  cartLoading={cartLoading}
                  setCartLoading={setCartLoading}
                  addToCart={addToCart}
                  showAlert={showAlert}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Separate component for the product card to handle local state more cleanly
function ProductCard({
  item,
  isSold,
  inCart,
  currentUser,
  wishlistedIds,
  setWishlistedIds,
  wishlistLoading,
  setWishlistLoading,
  cartLoading,
  setCartLoading,
  addToCart,
  showAlert
}: any) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundImage: 'url("/card.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundBlendMode: "multiply"
      }}
      className="group rounded-xl shadow overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-full relative"
    >
      <div className="relative aspect-video overflow-hidden">
        <Link href={`/dashboard/item/${item.id}`}>
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "/images/placeholder.jpg";
            }}
          />
        </Link>
        {/* Wishlist Heart */}
        <button
          aria-label="Add to wishlist"
          disabled={wishlistLoading === item.id}
          className={`absolute top-3 right-3 rounded-full p-2 shadow ${wishlistedIds.includes(item.id) ? 'bg-pink-100' : 'bg-white'} hover:bg-pink-100 disabled:opacity-50 disabled:cursor-not-allowed z-20`}
          onClick={async (e) => {
            e.preventDefault();
            if (!currentUser?.id) {
              showAlert('Login Required', 'Please log in to use wishlist', 'info');
              return;
            }
            setWishlistLoading(item.id);
            try {
              if (wishlistedIds.includes(item.id)) {
                await removeFromWishlist(currentUser.id, item.id);
                setWishlistedIds((prev: string[]) => prev.filter(id => id !== item.id));
              } else {
                await addToWishlist(currentUser.id, item.id);
                setWishlistedIds((prev: string[]) => [...prev, item.id]);
              }
            } catch (err) {
              console.error('Wishlist toggle failed:', err);
            } finally {
              setWishlistLoading(null);
            }
          }}
        >
          {wishlistLoading === item.id ? (
            <svg className="animate-spin h-6 w-6 text-amber-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={wishlistedIds.includes(item.id) ? '#ec4899' : 'none'} stroke={wishlistedIds.includes(item.id) ? '#ec4899' : '#9ca3af'} className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
            </svg>
          )}
        </button>
        {isSold && (
          <motion.div
            initial={false}
            animate={{ height: isHovered ? '100%' : 44 }}
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-red-700/80 flex items-center justify-center z-10 overflow-hidden"
          >
            <span className="text-white font-bold text-lg tracking-[0.2em] text-center block whitespace-nowrap">SOLD OUT</span>
          </motion.div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex flex-col flex-1">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 line-clamp-1">{item.name}</h3>
              <p className="text-gray-500 text-sm mt-1 line-clamp-2">{item.era}</p>
            </div>
            <div className="text-right ml-2">
              <p className="font-bold text-amber-700 whitespace-nowrap">{formatCurrency(item.price)}</p>
              {item.discount && (
                <span className="inline-block bg-red-100 text-red-800 text-xs font-medium px-1.5 py-0.5 rounded mt-1">
                  {item.discount}% OFF
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 line-clamp-2 text-gray-600 text-sm">
            {item.description}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/dashboard/item/${item.id}`}
            className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-800 text-center font-medium py-2 px-4 rounded-lg transition-colors"
          >
            View Details
          </Link>

          {isSold ? (
            <button
              disabled
              className="flex-1 bg-red-100 text-red-800 font-medium py-2 px-4 rounded-lg cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : inCart ? (
            <button
              disabled
              className="flex-1 bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg cursor-not-allowed"
            >
              In Cart
            </button>
          ) : (
            <button
              onClick={async () => {
                setCartLoading(item.id);
                try {
                  await addToCart(item.id);
                } finally {
                  setCartLoading(null);
                }
              }}
              disabled={cartLoading === item.id}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {cartLoading === item.id ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Adding...
                </>
              ) : (
                'Add to Cart'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
