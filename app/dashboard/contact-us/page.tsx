"use client";

import { useState, useEffect } from 'react';
import { getUserData } from '../../../lib/auth';
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";
import { SiGmail } from 'react-icons/si';
export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientUserData, setClientUserData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Contact Us | Golden ERA";
    // Safely get user data on the client side to avoid hydration mismatch
    const data = getUserData();
    setClientUserData(data);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const submissionData = {
      name: clientUserData?.name || formData.name,
      email: clientUserData?.email || formData.email,
      subject: formData.subject,
      message: formData.message
    };

    try {
      const response = await fetch('/api/send-contact-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        // Revert button text after 5 seconds
        setTimeout(() => {
          setSubmitted(false);
        }, 5000);
      } else {
        setError(data.error || 'Failed to send message. Please try again later.');
      }
    } catch (err) {
      console.error('Contact form error:', err);
      setError('An network error occurred. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-amber-50 min-h-full">
      {/* Hero Section */}
      <div className="relative bg-black text-white py-16 mb-8 rounded-xl overflow-hidden">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("/bg8.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}></div>
        </div>
        <div className="relative z-10 text-center">
          <div className="flex justify-center mb-4">
            <img src="/logo.png" alt="Golden Era Logo" className="h-20 md:h-28 w-auto object-contain drop-shadow-lg" />
          </div>
          <p className="text-xl text-amber-100 max-w-2xl mx-auto">
            We'd love to hear from you. Get in touch with our antique experts.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-6 md:space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-amber-900">Contact Us</h1>
              <p className="text-gray-600 mt-4 leading-relaxed">
                Have a question about a specific antique or need assistance with your collection? Our curators are here to help.
              </p>
            </div>

            <div className="space-y-4 md:space-y-6">
              {/* Phone */}
              <div className="flex items-start p-4 bg-white rounded-xl shadow-sm border border-amber-50">
                <div className="bg-amber-100 p-3 rounded-lg text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-amber-900">Phone</h3>
                  <p className="text-gray-600 mt-1">+91 98765 43210</p>
                  <p className="text-gray-500 text-sm">Mon–Sat: 10AM – 7PM</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start p-4 bg-white rounded-xl shadow-sm border border-amber-50">
                <div className="bg-amber-100 p-3 rounded-lg text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-amber-900">Email</h3>
                  <p className="text-gray-600 mt-1">info@goldenera.com</p>
                  <p className="text-gray-600">support@goldenera.com</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start p-4 bg-white rounded-xl shadow-sm border border-amber-50">
                <div className="bg-amber-100 p-3 rounded-lg text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-amber-900">Visit Us</h3>
                  <p className="text-gray-600 mt-1">123 Heritage Street</p>
                  <p className="text-gray-600">Mumbai, Maharashtra 400001</p>
                </div>

              </div>

              {/* Social */}
              <div className="flex items-start p-4 bg-white rounded-xl shadow-sm border border-amber-50">

                <div className="ml-4">
                  <h3 className="font-bold text-amber-900 mb-2">Follow Us On</h3>
                  <div className='flex item-center justify-center gap-2'>
                    <p className="text-gray-600 text-xl cursor-pointer hover:text-blue-600"><FaFacebook /></p>
                    <p className="text-gray-600 text-xl cursor-pointer hover:text-pink-600"><FaInstagram /></p>
                    <p className="text-gray-600 text-xl cursor-pointer hover:text-blue-600"><FaTwitter /></p>
                    <p className="text-gray-600 text-xl cursor-pointer hover:text-red-600"><SiGmail /></p>

                  </div>


                </div>

              </div>

            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-amber-900 mb-6">Send Us a Message</h2>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      placeholder="Enter your name"
                      value={clientUserData?.name || formData.name}
                      onChange={handleChange}
                      disabled={!!clientUserData?.name}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 disabled:bg-gray-50 text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      placeholder="Enter your email"
                      value={clientUserData?.email || formData.email}
                      onChange={handleChange}
                      disabled={!!clientUserData?.email}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 disabled:bg-gray-50 text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                  >
                    <option value="">Select a subject</option>
                    <option value="Product Inquiry">Product Inquiry</option>
                    <option value="Shipping & Delivery">Shipping & Delivery</option>
                    <option value="Return & Refund">Return & Refund</option>
                    <option value="Authenticity Check">Authenticity Check</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Tell us how we can help you..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                  ></textarea>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center ${submitted
                      ? 'bg-amber-600 hover:bg-green-700 text-white'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending Message...
                      </>
                    ) : submitted ? (
                      'Message Sent Successfully'
                    ) : (
                      'Send Message'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
