"use client";

import { useState, use, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '../../../../lib/utils';
import { useCart } from '../../../../lib/cartContext';
import { getUserData } from '../../../../lib/auth';
import { isItemPurchased } from '../../../../lib/userPurchases';
import { motion } from 'framer-motion';

export default function ItemDetailPage({ params }) {
  const router = useRouter();
  const { cartItems, addToCart, removeFromCart } = useCart();
  const unwrappedParams = use(params);
  const itemId = unwrappedParams.id;

  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isSoldOut, setIsSoldOut] = useState(false);
  const [scrollPhase, setScrollPhase] = useState('image');

  // Zoom functionality for product image
  const imageContainerRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const zoomLevel = 2.5; // Magnification level

  // Hero Torch Effect functionality
  const heroContainerRef = useRef(null);
  const [heroMousePos, setHeroMousePos] = useState({ x: 0, y: 0 });
  const [isHeroHovering, setIsHeroHovering] = useState(false);

  useEffect(() => {
    document.title = item ? `${item.name} | Golden ERA` : "Item Details | Golden ERA";
  }, [item]);

  // Track scroll phase
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;

      if (scrollPosition < windowHeight * 0.5) {
        setScrollPhase('image');
      } else if (scrollPosition < windowHeight * 1.5) {
        setScrollPhase('name');
      } else {
        setScrollPhase('details');
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch item from database
  useEffect(() => {
    const loadItem = async () => {
      setIsLoading(true);
      try {
        let foundItem = null;
        const response = await fetch('/api/products');
        const data = await response.json();

        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          foundItem = data.products.find(
            (p) => String(p.id) === String(itemId) || (p.productId && String(p.productId) === String(itemId))
          );
        }

        if (!foundItem) {
          // Fallback to static data
          const { antiqueItems } = await import('../../all-items/itemsData');
          foundItem = antiqueItems.find(
            (p) => String(p.id) === String(itemId) || (p.productId && String(p.productId) === String(itemId))
          );
        }

        setItem(foundItem || null);
      } catch (error) {
        console.error('Error loading item:', error);
        // Fallback to static data
        try {
          const { antiqueItems } = await import('../../all-items/itemsData');
          const foundItem = antiqueItems.find(
            (p) => String(p.id) === String(itemId) || (p.productId && String(p.productId) === String(itemId))
          );
          setItem(foundItem || null);
        } catch (e) {
          console.error('Error loading static item fallback:', e);
          setItem(null);
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (itemId) {
      loadItem();
    }
  }, [itemId]);

  // Get current user data and check if item is purchased
  useEffect(() => {
    const loadSoldOutStatus = async () => {
      const userData = getUserData();
      setCurrentUser(userData);

      if (item) {
        const targetId = item.productId || item.id;
        const soldOut = await isItemPurchased(targetId) || (item.id ? await isItemPurchased(item.id) : false);
        setIsSoldOut(soldOut);
      }
    };

    if (item) {
      loadSoldOutStatus();
    }
  }, [item]);

  const isInCart = item
    ? cartItems.some(
        (cartItem) =>
          String(cartItem.id) === String(itemId) ||
          String(cartItem.id) === String(item.id) ||
          (item.productId && String(cartItem.id) === String(item.productId))
      )
    : false;

  if (isLoading) {
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Loading item details...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center py-12">
        <div className="bg-white rounded-xl shadow p-12 text-center max-w-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Item not found</h3>
          <p className="mt-2 text-gray-500">
            The antique item you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => router.push('/dashboard/all-items')}
            className="mt-6 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Browse Collection
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (isSoldOut || !item) return;

    setIsAddingToCart(true);
    addToCart(item.id || item.productId || itemId);
    setTimeout(() => setIsAddingToCart(false), 1000);
  };

  const handleRemoveFromCart = () => {
    if (!item) return;
    removeFromCart(item.id || item.productId || itemId);
  };

  const handleBuyNow = () => {
    if (isSoldOut || !item) return;

    const targetId = item.id || item.productId || itemId;
    if (!isInCart) {
      addToCart(targetId);
    }

    router.push('/dashboard/checkout');
  };

  const handleMouseMove = (e) => {
    if (!imageContainerRef.current) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setMousePosition({ x, y });
  };

  const handleMouseEnter = () => setIsHovering(true);
  const handleMouseLeave = () => setIsHovering(false);

  const handleHeroMouseMove = (e) => {
    if (heroContainerRef.current) {
      const rect = heroContainerRef.current.getBoundingClientRect();
      setHeroMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  return (
    <div className="bg-amber-50 min-h-full">
      {/* Full Screen Hero Image */}
      <motion.section
        ref={heroContainerRef}
        className="relative h-screen w-full overflow-hidden cursor-default"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        onMouseMove={handleHeroMouseMove}
        onMouseEnter={() => setIsHeroHovering(true)}
        onMouseLeave={() => setIsHeroHovering(false)}
      >
        {/* Full Screen Image - No Crop */}
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${item.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />

        {/* Solid Overlay - Replicating app/page.tsx logic */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none bg-black/70 ${isHeroHovering ? 'opacity-0' : 'opacity-100'}`}
          style={{
            backgroundColor: isSoldOut ? 'rgba(0, 0, 0, 0.5)' : undefined
          }}
        ></div>

        {/* Spot Light Overlay - Replicating app/page.tsx logic */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none ${isHeroHovering ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background: `radial-gradient(circle 400px at ${heroMousePos.x}px ${heroMousePos.y}px, transparent 0%, rgba(0, 0, 0, 0.3) 30%, rgba(0, 0, 0, 0.6) 70%, rgba(0, 0, 0, 0.7) 100%)`
          }}
        ></div>


        {/* Back Button */}
        <motion.div
          className="absolute top-6 left-4 sm:left-6 z-20"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <button
            onClick={() => router.back()}
            className="group flex items-center text-white hover:text-amber-300 transition-all duration-300 font-medium bg-black/40 backdrop-blur-sm px-4 py-2 rounded-lg hover:bg-black/60"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Collection
          </button>
        </motion.div>

        {/* Item Name - Always visible on hero with overlay */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center z-10 px-4"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
        >
          <div className="text-center">
            <motion.h1
              className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold text-white tracking-tight"
              style={{
                textShadow: '0 4px 30px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.8)',
                fontWeight: 900
              }}
            >
              {item.name}
            </motion.h1>
          </div>
        </motion.div>
      </motion.section>

      {/* Product Details Section - Slides up over the image */}
      <motion.section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-32 relative z-20"
        initial={{ opacity: 0, y: 100 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-amber-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-10">
            {/* Product Image - Left Side - Full Size */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div
                ref={imageContainerRef}
                className="relative overflow-hidden rounded-xl bg-linear-to-br from-gray-100 to-gray-200 shadow-lg cursor-crosshair"
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-contain"
                  style={{ minHeight: '300px', maxHeight: '500px' }}
                  onError={(e) => {
                    const target = e.target;
                    target.src = "/images/placeholder.jpg";
                  }}
                />

                {/* Full Screen Zoom Window */}
                {isHovering && (
                  <>
                    {/* Overlay background */}
                    <div className="fixed inset-0 bg-black/80 z-50" />

                    {/* Full width zoomed image container */}
                    <motion.div
                      className="fixed inset-x-0 top-0 bottom-0 z-50 flex items-center justify-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {/* Zoomed image view - full width */}
                      <div
                        className="relative w-full h-full"
                        style={{
                          backgroundImage: `url(${item.image})`,
                          backgroundSize: `${zoomLevel * 100}%`,
                          backgroundPosition: `${mousePosition.x}% ${mousePosition.y}%`,
                          backgroundRepeat: 'no-repeat',
                        }}
                      />

                      {/* Close button */}
                      <button
                        onClick={() => setIsHovering(false)}
                        className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white p-3 rounded-full transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>

                      {/* Zoom level indicator */}
                      <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm">
                        🔍 {zoomLevel}x Zoom - Move mouse to explore
                      </div>
                    </motion.div>
                  </>
                )}

                {/* Zoom hint icon */}
                {!isHovering && (
                  <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                    Hover to zoom
                  </div>
                )}
              </div>

              {/* Image caption */}
              <div className="bg-linear-to-r from-amber-50 to-amber-100/50 rounded-lg p-4 border-l-4 border-amber-400">
                <p className="text-sm text-amber-900 italic">
                  "{item.era}" - A masterpiece from the {item.category.toLowerCase()} collection
                </p>
              </div>
            </motion.div>

            {/* Product Info - Right Side */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {/* Title and Price */}
              <div className="border-b-2 border-amber-200 pb-6">
                <motion.h2
                  className="text-2xl sm:text-3xl md:text-4xl font-bold text-amber-900 mb-3"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false }}
                  transition={{ delay: 0.3 }}
                >
                  {item.name}
                </motion.h2>
                <motion.p
                  className="text-sm sm:text-base text-amber-700 font-medium mb-4"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: false }}
                  transition={{ delay: 0.4 }}
                >
                  {item.era}
                </motion.p>

                <motion.div
                  className="flex items-baseline gap-4"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false }}
                  transition={{ delay: 0.5 }}
                >
                  <p className="text-3xl sm:text-4xl font-bold bg-linear-to-r from-amber-700 to-amber-600 bg-clip-text text-transparent">
                    {formatCurrency(item.price)}
                  </p>
                  {item.discount && Number(item.discount) > 0 && (
                    <span className="text-xl text-gray-500 line-through">
                      {formatCurrency((Number(item.price) * 100) / (100 - Number(item.discount)))}
                    </span>
                  )}
                </motion.div>
              </div>

              {/* Description */}
              <motion.p
                className="text-gray-700 leading-relaxed text-base"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ delay: 0.3 }}
              >
                {item.description}
              </motion.p>

              {/* Item Details Grid */}
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false }}
                transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
              >
                {[
                  { label: 'Category', value: item.category, icon: '📜' },
                  { label: 'Material', value: item.material, icon: '⚱️' },
                  { label: 'Dimensions', value: item.dimensions, icon: '📏' },
                  { label: 'Condition', value: item.condition, icon: '✨' }
                ].map((detail, index) => (
                  <motion.div
                    key={index}
                    className="bg-linear-to-br from-amber-50/50 to-amber-100/30 rounded-lg p-4 border border-amber-200/50 hover:border-amber-300 transition-all duration-300 hover:shadow-md"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{detail.icon}</span>
                      <h3 className="text-xs font-semibold text-amber-800 uppercase tracking-wide">
                        {detail.label}
                      </h3>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mt-1">{detail.value}</p>
                  </motion.div>
                ))}
              </motion.div>

              {/* Historical Significance */}
              <motion.div
                className="bg-linear-to-r from-amber-50 to-transparent rounded-xl p-6 border-l-4 border-amber-500"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.5 }}
              >
                <h3 className="text-lg font-bold text-amber-900 mb-3 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Historical Significance
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {item.history}
                </p>
              </motion.div>

              {/* Provenance */}
              <motion.div
                className="bg-linear-to-br from-amber-100/40 to-amber-50/30 rounded-xl p-6 border border-amber-200"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.5 }}
              >
                <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Provenance & Authenticity
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-amber-700 mt-1">•</span>
                    <p className="text-gray-700">
                      <span className="font-semibold text-amber-900">Previously owned by:</span> {item.ownedBy}
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-amber-700 mt-1">•</span>
                    <p className="text-gray-700">
                      <span className="font-semibold text-amber-900">Created:</span> {item.whenCreated}
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-amber-700 mt-1">•</span>
                    <p className="text-gray-700">
                      <span className="font-semibold text-amber-900">Authenticity:</span> {item.authenticity}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                className="pt-4"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ delay: 0.5 }}
              >
                {isSoldOut ? (
                  <div className="bg-linear-to-r from-red-50 to-red-100 border-2 border-red-300 py-4 px-6 rounded-xl text-center shadow-md">
                    <div className="flex items-center justify-center gap-2 text-red-800">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span className="font-bold text-lg">This Item Has Been Sold</span>
                    </div>
                    <p className="text-sm text-red-700 mt-2">This unique antique is no longer available for purchase</p>
                  </div>
                ) : (
                  <motion.div
                    className="flex flex-col sm:flex-row gap-4"
                    whileHover={{ scale: 1.01 }}
                  >
                    {isInCart ? (
                      <motion.button
                        onClick={handleRemoveFromCart}
                        className="flex-1 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.03, boxShadow: "0 10px 20px rgba(0,0,0,0.15)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Remove from Cart
                      </motion.button>
                    ) : (
                      <motion.button
                        onClick={handleAddToCart}
                        disabled={isAddingToCart}
                        className="flex-1 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.03, boxShadow: "0 10px 20px rgba(0,0,0,0.15)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {isAddingToCart ? 'Adding to Cart...' : 'Add to Cart'}
                      </motion.button>
                    )}

                    <motion.button
                      onClick={handleBuyNow}
                      className="flex-1 bg-linear-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.03, boxShadow: "0 10px 20px rgba(0,0,0,0.15)" }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Buy Now
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Bottom spacing */}
      <div className="h-16"></div>
    </div>
  );
}
