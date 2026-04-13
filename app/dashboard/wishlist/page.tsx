"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { antiqueItems } from '../all-items/itemsData';
import { getUserData } from '../../../lib/auth';
import { fetchWishlist, removeFromWishlist } from '../../../lib/wishlistService';
import { formatCurrency } from '../../../lib/utils';
import { isItemPurchased } from '../../../lib/userPurchases';
import { Skeleton, ProductCardSkeleton } from '../../../components/Skeleton';

export default function WishlistPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [soldOutStatus, setSoldOutStatus] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    document.title = "Wishlist | Golden ERA";
  }, []);

  useEffect(() => {
    const user = getUserData();
    setCurrentUser(user);
    (async () => {
      if (user?.id) {
        try {
          const ids = await fetchWishlist(user.id);
          setWishlistedIds(ids);
        } catch (e) {
          console.error('Failed to fetch wishlist', e);
        }
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const status: Record<string, boolean> = {};
      for (const id of wishlistedIds) {
        status[id] = await isItemPurchased(id);
      }
      setSoldOutStatus(status);
    })();
  }, [wishlistedIds]);

  const items = antiqueItems.filter(i => wishlistedIds.includes(i.id));

  if (!currentUser) {
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center py-12">
        <div className="bg-white rounded-xl shadow p-12 text-center max-w-md">
          <h3 className="mt-4 text-lg font-medium text-gray-900">Please Log In</h3>
          <p className="mt-2 text-gray-500">Log in to view your wishlist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 min-h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-amber-900">My Wishlist</h1>
        <p className="text-gray-600 mt-2">Save your favorite antiques</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <h3 className="mt-4 text-lg font-medium text-gray-900">No items in wishlist</h3>
          <p className="mt-2 text-gray-500">Browse items and tap the pink heart to save.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(item => (
            <ProductCard
              key={item.id}
              item={item}
              isSold={soldOutStatus[item.id] || false}
              currentUser={currentUser}
              removeFromWishlist={removeFromWishlist}
              setWishlistedIds={setWishlistedIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Separate component for the product card to handle local state more cleanly
function ProductCard({ item, isSold, currentUser, removeFromWishlist, setWishlistedIds }: any) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      key={item.id}
      className="bg-white rounded-xl shadow overflow-hidden group relative flex flex-col h-full"
    >
      <div className="relative aspect-video overflow-hidden">
        <Link href={`/dashboard/item/${item.id}`}>
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        </Link>
        {isSold && (
          <motion.div
            initial={false}
            animate={{ height: isHovered ? '100%' : 44 }}
            transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-red-600 flex items-center justify-center z-10 overflow-hidden"
          >
            <span className="text-white font-bold tracking-[0.2em] text-center block whitespace-nowrap">
              SOLD OUT
            </span>
          </motion.div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium text-gray-900 line-clamp-1">{item.name}</h3>
            <p className="text-gray-500 text-sm mt-1">{item.era}</p>
          </div>
          <p className="font-bold text-amber-700 whitespace-nowrap ml-2">{formatCurrency(item.price)}</p>
        </div>
        <div className="mt-auto pt-4 flex gap-2">
          <Link href={`/dashboard/item/${item.id}`} className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-800 text-center font-medium py-2 px-4 rounded-lg">View Details</Link>
          <button
            className="flex-1 bg-pink-100 hover:bg-pink-200 text-pink-800 font-medium py-2 px-4 rounded-lg"
            onClick={async () => {
              try {
                await removeFromWishlist(currentUser.id, item.id);
                setWishlistedIds((prev: string[]) => prev.filter(id => id !== item.id));
              } catch (e) {
                console.error('Failed to remove from wishlist', e);
              }
            }}
          >
            Remove
          </button>
        </div>
      </div>
    </motion.div>
  );
}