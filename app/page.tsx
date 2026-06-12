"use client";

import Link from 'next/link';
import Image from "next/image";
import { useState, useEffect, useRef } from 'react';
import { HeroSkeleton } from '../components/Skeleton';

export default function Home() {

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Home | Golden ERA";
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Hero Section */}
      <div
        ref={containerRef}
        className="relative overflow-hidden cursor-default"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        style={{
          backgroundImage: 'url("/bg5.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply"
        }}
      >
        {/* Solid Overlay */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none bg-black/70 ${isHovering ? 'opacity-0' : 'opacity-100'}`}
        ></div>

        {/* Spot Light Overlay */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none ${isHovering ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background: `radial-gradient(circle 400px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0, 0, 0, 0.3) 30%, rgba(0, 0, 0, 0.6) 70%, rgba(0, 0, 0, 0.7) 100%)`
          }}
        ></div>
        {loading ? (
          <HeroSkeleton />
        ) : (
          <div className=" relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
            <div className="text-center">
              <div className=" flex justify-center mb-4 md:mb-6">
                <img src="/shadow.webp" alt="Golden Era Logo" className="h-32 md:h-40 lg:h-48 w-auto object-contain drop-shadow-2xl" />
              </div>
              <p className="text-lg sm:text-xl md:text-2xl text-amber-100 max-w-2xl md:max-w-3xl mx-auto mb-6 md:mb-10">
                Discover exquisite antique treasures from bygone eras. From royal artifacts to timeless art pieces, find the perfect piece of history for your collection.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
                <Link
                  href="/register"
                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 md:py-3 px-6 md:px-8 rounded-full text-base md:text-lg transition duration-300 transform hover:scale-105 inline-block"
                >
                  Get Started
                </Link>
                <Link
                  href="/login"
                  className="bg-transparent hover:bg-amber-800 text-white font-bold py-2.5 md:py-3 px-6 md:px-8 rounded-full text-base md:text-lg border-2 border-white transition duration-300 inline-block"
                >
                  Login
                </Link>

              </div>
            </div>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="py-12 md:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-amber-900 mb-3 md:mb-4">Our Collection</h2>
            <p className="text-base md:text-lg text-gray-600 max-w-xl md:max-w-2xl mx-auto">
              Explore our carefully curated selection of antique treasures spanning centuries of history and craftsmanship.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            <div className="bg-amber-50 rounded-xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-amber-100 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 md:h-8 md:w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-amber-900 mb-2 md:mb-3">Royal Artifacts</h3>
              <p className="text-sm md:text-base text-gray-600">
                Discover exquisite pieces from royal collections, including jewelry, crowns, and ceremonial objects.
              </p>
            </div>

            <div className="bg-amber-50 rounded-xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-amber-100 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 md:h-8 md:w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-amber-900 mb-2 md:mb-3">Historical Paintings</h3>
              <p className="text-sm md:text-base text-gray-600">
                Authentic paintings from renowned artists of different historical periods, each with documented provenance.
              </p>
            </div>

            <div className="bg-amber-50 rounded-xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-amber-100 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 md:h-8 md:w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-amber-900 mb-2 md:mb-3">Ancient Pottery</h3>
              <p className="text-sm md:text-base text-gray-600">
                Rare pottery pieces from ancient civilizations, each telling a unique story of cultural heritage.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="py-12 md:py-16 bg-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="w-full md:w-1/2">
              <div className="border-2 border-dashed rounded-xl w-full h-64 sm:h-80 md:h-96"
                style={{
                  backgroundImage: 'url("/bg.jpg")',
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                  backgroundBlendMode: "multiply"
                }}
              />
            </div>
            <div className="w-full md:w-1/2">
              <h2 className="text-2xl md:text-3xl font-bold text-amber-900 mb-4 md:mb-6">Preserving History, One Piece at a Time</h2>
              <p className="text-gray-700 mb-4 md:mb-6 text-base md:text-lg">
                At GoldenEra, we are passionate about preserving and sharing the beauty of historical artifacts. Each piece in our collection has been carefully authenticated and documented to ensure its historical significance.
              </p>
              <p className="text-gray-700 mb-6 md:mb-8 text-base md:text-lg">
                Our experts work tirelessly to source the finest antique pieces from around the world, ensuring that every item meets our strict standards of authenticity and quality.
              </p>
              <Link
                href="/register"
                className="bg-amber-700 hover:bg-amber-800 text-white font-bold py-2.5 md:py-3 px-6 md:px-8 rounded-full transition duration-300 text-sm md:text-base inline-block"
              >
                Start Your Collection
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}