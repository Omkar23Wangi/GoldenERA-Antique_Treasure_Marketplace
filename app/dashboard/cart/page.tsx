"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { antiqueItems } from '../all-items/itemsData';
import { formatCurrency, calculateTax, calculateShipping } from '../../../lib/utils';
import { useCart } from '../../../lib/cartContext';
import { getUserData } from '../../../lib/auth';
import { isItemPurchased } from '../../../lib/userPurchases';
import { Skeleton, CartItemSkeleton } from '../../../components/Skeleton';

export default function CartPage() {
  const router = useRouter();
  const { cartItems, removeFromCart } = useCart();
  const [selectedAddress, setSelectedAddress] = useState('default');
  const [newAddress, setNewAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [soldOutItems, setSoldOutItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Shopping Cart | Golden ERA";
  }, []);

  // Get current user data and check for sold out items
  useEffect(() => {
    const checkSoldOutItems = async () => {
      const userData = getUserData();
      setCurrentUser(userData);

      if (userData) {
        // Check which items in the cart are sold out
        const soldOutItemIds = new Set<string>();
        for (const cartItem of cartItems) {
          const isSoldOut = await isItemPurchased(cartItem.id);
          if (isSoldOut) {
            soldOutItemIds.add(cartItem.id);
          }
        }
        setSoldOutItems(soldOutItemIds);
      }
      setLoading(false);
    };

    checkSoldOutItems();
  }, [cartItems]);

  // Get item details for cart items
  const cartItemsWithDetails = cartItems.map(cartItem => {
    const item = antiqueItems.find(i => i.id === cartItem.id);
    return {
      ...cartItem,
      item: item || null
    };
  }).filter(cartItem => cartItem.item !== null);

  // Calculate totals
  const subtotal = cartItemsWithDetails.reduce((sum, cartItem) => {
    return sum + (cartItem.item?.price || 0);
  }, 0);

  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(subtotal);
  const total = subtotal + shipping + tax;

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId);
  };

  const handleCheckout = () => {
    // In a real app, this would process the order
    router.push('/dashboard/checkout');
  };

  if (loading) {
    return (
      <div className="bg-amber-50 min-h-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {[...Array(3)].map((_, i) => (
                <CartItemSkeleton key={i} />
              ))}
            </div>
            <div className="bg-white rounded-xl shadow p-6 h-fit space-y-4">
              <Skeleton className="h-6 w-32" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-amber-900 mb-8">Shopping Cart</h1>

        {cartItemsWithDetails.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-12 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Your cart is empty</h3>
            <p className="mt-2 text-gray-500">
              Start adding some amazing antique items to your collection.
            </p>
            <button
              onClick={() => router.push('/dashboard/all-items')}
              className="mt-6 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Browse Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow overflow-hidden">
                <div className="divide-y divide-gray-200">
                  {cartItemsWithDetails.map((cartItem) => {
                    const isSoldOut = soldOutItems.has(cartItem.id);
                    return (
                      <div key={cartItem.id} className="p-6 flex flex-col sm:flex-row">
                        <div className="relative aspect-video overflow-hidden rounded-xl sm:w-32 sm:h-32 flex-shrink-0">
                          <img
                            src={cartItem.item?.image || "/images/placeholder.jpg"}
                            alt={cartItem.item?.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback to placeholder if image doesn't load
                              const target = e.target as HTMLImageElement;
                              target.src = "/images/placeholder.jpg";
                            }}
                          />
                          {isSoldOut && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-xl">
                              <span className="text-white text-sm font-bold bg-red-600 px-2 py-1 rounded">
                                SOLD OUT
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 sm:mt-0 sm:ml-6 flex-1">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="text-lg font-medium text-gray-900">{cartItem.item?.name}</h3>
                              <p className="mt-1 text-gray-500">{cartItem.item?.era}</p>
                              {isSoldOut && (
                                <p className="mt-1 text-red-600 text-sm font-medium">
                                  This item has been sold to another user
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => handleRemoveItem(cartItem.id)}
                              className="text-gray-400 hover:text-gray-500"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          <div className="mt-4 flex items-center justify-between">
                            <div className="flex items-center">
                              <span className="text-gray-700">Unique Item</span>
                            </div>

                            <p className="text-lg font-medium text-gray-900">
                              {formatCurrency(cartItem.item?.price || 0)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-xl shadow p-6 sticky top-8">
                <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between">
                    <p className="text-gray-600">Subtotal</p>
                    <p className="text-gray-900">{formatCurrency(subtotal)}</p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-gray-600">Shipping</p>
                    <p className="text-gray-900">{formatCurrency(shipping)}</p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-gray-600">GST (18%)</p>
                    <p className="text-gray-900">{formatCurrency(tax)}</p>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex justify-between font-medium text-gray-900">
                    <p>Total</p>
                    <p>{formatCurrency(total)}</p>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={soldOutItems.size > 0}
                  className={`mt-6 w-full font-medium py-3 px-4 rounded-lg transition-colors ${soldOutItems.size > 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }`}
                >
                  Proceed to Checkout
                </button>

                {soldOutItems.size > 0 && (
                  <p className="mt-2 text-sm text-red-600 text-center">
                    Please remove sold out items before checkout
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}