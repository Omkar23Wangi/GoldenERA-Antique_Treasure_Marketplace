"use client";

import { useEffect } from 'react';

export default function AboutUsPage() {
  useEffect(() => {
    document.title = "About Us | Golden ERA";
  }, []);
  return (
    <div className="bg-amber-50 min-h-full">
      {/* Hero Section */}
      <div className="relative bg-black text-white py-20 mb-12 rounded-xl overflow-hidden">
        <div className="absolute inset-0 opacity-40 ">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("/bg10.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}></div>
        </div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <div className="flex justify-center mb-6">
            <img src="/logo.png" alt="Golden Era Logo" className="h-24 md:h-32 w-auto object-contain drop-shadow-xl" />
          </div>
          <p className="text-xl md:text-2xl text-amber-100 leading-relaxed">
            Preserving History, One Treasure at a Time
          </p>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-amber-900 mb-6">Our Story</h2>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Founded in 2010, GoldenEra has grown from a small antique shop to one of India's most trusted online marketplaces for authentic historical artifacts. Our journey began with a passion for preserving the rich cultural heritage of civilizations past.
              </p>
              <p className="text-gray-700 mb-4 leading-relaxed">
                We work closely with historians, archaeologists, and authenticators to ensure every piece in our collection meets the highest standards of authenticity and quality. From ancient artifacts to royal treasures, each item tells a unique story.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Our mission is to connect passionate collectors with rare, verified antiques that carry the essence of bygone eras, ensuring these precious pieces of history are preserved for future generations.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-xl overflow-hidden shadow-2xl">
                <img
                  src="/images/statue.jpg"
                  alt="Ancient Artifact"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-amber-600 text-white p-6 rounded-xl shadow-lg">
                <div className="text-4xl font-bold">13+</div>
                <div className="text-sm">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
            <div className="text-4xl font-bold text-amber-700 mb-2">500+</div>
            <div className="text-gray-600 font-medium">Rare Artifacts</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
            <div className="text-4xl font-bold text-amber-700 mb-2">50+</div>
            <div className="text-gray-600 font-medium">Countries Served</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
            <div className="text-4xl font-bold text-amber-700 mb-2">2000+</div>
            <div className="text-gray-600 font-medium">Happy Collectors</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
            <div className="text-4xl font-bold text-amber-700 mb-2">100%</div>
            <div className="text-gray-600 font-medium">Authenticated</div>
          </div>
        </div>
      </div>

      {/* What We Offer */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold text-amber-900 text-center mb-12">What We Offer</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:-translate-y-2">
            <div className="bg-amber-100 rounded-full w-16 h-16 flex items-center justify-center mb-6 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-amber-900 text-center mb-4">Authenticated Artifacts</h3>
            <p className="text-gray-600 text-center">
              Every piece is verified by certified historians and archaeologists to ensure complete authenticity and provenance.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:-translate-y-2">
            <div className="bg-amber-100 rounded-full w-16 h-16 flex items-center justify-center mb-6 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-amber-900 text-center mb-4">Rare Collection</h3>
            <p className="text-gray-600 text-center">
              Access exclusive artifacts from civilizations spanning thousands of years, carefully curated for discerning collectors.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow transform hover:-translate-y-2">
            <div className="bg-amber-100 rounded-full w-16 h-16 flex items-center justify-center mb-6 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-amber-900 text-center mb-4">Expert Guidance</h3>
            <p className="text-gray-600 text-center">
              Our team of antique specialists provides personalized consultation to help you find the perfect historical piece.
            </p>
          </div>
        </div>
      </div>

      {/* Our Process */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold text-amber-900 text-center mb-12">Our Authentication Process</h2>
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-amber-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="font-bold text-amber-900 mb-2">Discovery</h3>
              <p className="text-gray-600 text-sm">
                Artifacts are sourced from verified dealers, auctions, and estate sales worldwide.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-amber-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="font-bold text-amber-900 mb-2">Verification</h3>
              <p className="text-gray-600 text-sm">
                Expert historians and archaeologists verify authenticity and historical significance.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-amber-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="font-bold text-amber-900 mb-2">Documentation</h3>
              <p className="text-gray-600 text-sm">
                Complete provenance and authentication certificates are prepared for each piece.
              </p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="bg-amber-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="font-bold text-amber-900 mb-2">Listing</h3>
              <p className="text-gray-600 text-sm">
                Items are carefully cataloged and listed with detailed historical information.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <h2 className="text-3xl font-bold text-amber-900 text-center mb-12">Our Core Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-xl p-8 border-l-4 border-amber-600">
            <h3 className="text-xl font-bold text-amber-900 mb-3">🏛️ Heritage Preservation</h3>
            <p className="text-gray-700">
              We are committed to preserving and protecting historical artifacts for future generations, ensuring our rich cultural heritage is never lost.
            </p>
          </div>
          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-xl p-8 border-l-4 border-amber-600">
            <h3 className="text-xl font-bold text-amber-900 mb-3">✨ Authenticity First</h3>
            <p className="text-gray-700">
              Every piece in our collection undergoes rigorous authentication. We guarantee 100% verified artifacts with complete documentation.
            </p>
          </div>
          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-xl p-8 border-l-4 border-amber-600">
            <h3 className="text-xl font-bold text-amber-900 mb-3">🤝 Customer Trust</h3>
            <p className="text-gray-700">
              Building lasting relationships through transparency, honest appraisals, and exceptional customer service is at the heart of everything we do.
            </p>
          </div>
          <div className="bg-linear-to-br from-amber-50 to-amber-100 rounded-xl p-8 border-l-4 border-amber-600">
            <h3 className="text-xl font-bold text-amber-900 mb-3">🌍 Global Reach</h3>
            <p className="text-gray-700">
              We connect collectors worldwide with rare artifacts, making history accessible across borders while maintaining ethical sourcing standards.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-6xl  mx-auto px-4 mb-12">
        <div className="relative h-[450px] bg-amber-900 rounded-xl shadow-2xl text-center text-white overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0 opacity-80">
            <div className="absolute inset-0" style={{
              backgroundImage: 'url("/bg6.png")',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}></div>
          </div>
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-linear-to-r from-amber-900/80 to-amber-700/80 rounded-xl"></div>
          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center h-full px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Own a Piece of History?</h2>
            <p className="text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
              Explore our curated collection of authenticated antiques and find the perfect addition to your collection.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/dashboard/all-items"
                className="bg-white text-amber-900 font-bold py-3 px-8 rounded-lg hover:bg-amber-50 transition-colors inline-block"
              >
                Browse Collection
              </a>
              <a
                href="/dashboard/contact-us"
                className="bg-transparent border-2 border-white text-white font-bold py-3 px-8 rounded-lg hover:bg-white hover:text-amber-900 transition-colors inline-block"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
