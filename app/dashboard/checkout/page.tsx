"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { antiqueItems } from '../all-items/itemsData';
import { formatCurrency, calculateTax, calculateShipping } from '../../../lib/utils';
import { useCart } from '../../../lib/cartContext';
import { getUserData, setUserData } from '../../../lib/auth';
import { markItemAsPurchased } from '../../../lib/userPurchases';
import { usePopup } from '@/lib/PopupContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, clearCart } = useCart();
  const [selectedAddress, setSelectedAddress] = useState('default');
  const [newAddress, setNewAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  // Add state to hold order details
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [showSuccessCard, setShowSuccessCard] = useState(false);
  const { showAlert } = usePopup();

  useEffect(() => {
    document.title = "Checkout | Golden ERA";

    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Get current user data - Enhanced version
  useEffect(() => {
    // Directly access localStorage to ensure we get the latest data
    const loadUserData = () => {
      try {
        const userDataStr = localStorage.getItem('userData');

        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          setCurrentUser(userData);
        } else {
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    // Load immediately
    loadUserData();
  }, []);

  // Get item details for cart items
  const cartItemsWithDetails = cartItems.map(cartItem => {
    // Use string coercion to safely match localStorage entries (which might be numbers) to string IDs
    const item = antiqueItems.find(i => String(i.id) === String(cartItem.id));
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

  // Update payment method if total exceeds 5 lakh
  useEffect(() => {
    if (total > 500000 && paymentMethod === 'Razorpay') {
      setPaymentMethod('Card');
    }
  }, [total, paymentMethod]);

  const handlePlaceOrder = async () => {
    setCheckoutError(null);
    setIsProcessing(true);

    if (paymentMethod === 'Card') {
      if (!cardNumber || cardNumber.length !== 16) {
        setCheckoutError('Please enter a valid 16-digit card number.');
        setIsProcessing(false);
        return;
      }
      if (!bankName) {
        setCheckoutError('Please select your bank.');
        setIsProcessing(false);
        return;
      }
      if (!expiry || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        setCheckoutError('Please enter a valid expiry date (MM/YY).');
        setIsProcessing(false);
        return;
      }
      if (!cvv || cvv.length !== 3) {
        setCheckoutError('Please enter a valid 3-digit CVV.');
        setIsProcessing(false);
        return;
      }

      // Process direct card payment
      setTimeout(async () => {
        await completeOrderFlow(`card_${Math.floor(Math.random() * 1000000)}`);
      }, 1500);
      return;
    }

    // Generate Razorpay Order
    try {
      const response = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          currency: 'INR',
          receipt: `receipt_${Math.floor(Math.random() * 1000000)}`
        })
      });

      if (!response.ok) {
        throw new Error('Failed to initiate Razorpay order');
      }

      const rzpOrder = await response.json();

      const options = {
        key: 'rzp_test_SbpLyLPqJtWacX', // Using the test key ID from env directly here as browser doesn't expose it
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'Golden Era',
        description: 'Antique Product Purchase',
        order_id: rzpOrder.id,
        handler: async function (response: any) {
          // Process order after successful payment
          await completeOrderFlow(response.razorpay_payment_id);
        },
        prefill: {
          name: currentUser?.name || '',
          email: currentUser?.email || '',
        },
        theme: {
          color: '#92400e' // amber-800
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      console.error('Razorpay Error:', error);
      setCheckoutError('Payment failed to initialize. Please try again.');
      setIsProcessing(false);
    }
  };

  const completeOrderFlow = async (paymentId: string) => {
    // Re-calculate totals to ensure consistency
    const orderTotal = total;
    const orderItemsWithDetails = [...cartItemsWithDetails];
    const orderDeliveryDate = new Date();
    orderDeliveryDate.setMonth(orderDeliveryDate.getMonth() + 1);

    // Set order details in state for success UI
    setOrderDetails({
      total: orderTotal,
      items: orderItemsWithDetails,
      deliveryDate: orderDeliveryDate,
      paymentMethod: 'Razorpay'
    });

    setOrderPlaced(true);
    setIsProcessing(false);

    // After 3 seconds, show the receipt card
    setTimeout(() => {
      setShowSuccessCard(true);
    }, 3000);

    // Generate a random order ID
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    // Determine the shipping address
    const shippingAddress = selectedAddress === 'default'
      ? (newAddress || (currentUser?.address) || '123 Heritage Lane, Antique District, AD 10001')
      : newAddress;

    // If user selected a new address, persist it locally and server-side
    if (currentUser && selectedAddress === 'new' && newAddress && newAddress.trim() !== '') {
      try {
        const updated = { ...currentUser, address: newAddress.trim() };
        setUserData(updated);
        setCurrentUser(updated);
        // Persist to server
        await fetch('/api/update-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.id, address: newAddress.trim() }),
        });
      } catch (err) {
        console.warn('Failed to persist new address; continuing with order:', err);
      }
    }

    // Mark items as purchased by the current user
    if (currentUser) {
      // Create order items for email
      const orderItems = orderItemsWithDetails.map(cartItem => ({
        name: cartItem.item?.name || 'Unknown Item',
        quantity: 1,
        price: cartItem.item?.price || 0
      }));

      // Send order confirmation email
      try {
        if (!currentUser.email) {
          throw new Error('Missing user email');
        }
        const response = await fetch('/api/send-order-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: currentUser.email,
            orderId: orderId,
            totalAmount: orderTotal,
            items: orderItems,
            deliveryDate: orderDeliveryDate.toISOString(),
            paymentMethod: paymentMethod
          }),
        });

        const resJson = await response.json().catch(() => null);
        if (!response.ok) {
          console.error('Failed to send order confirmation email', (resJson && (resJson.error || resJson.details)) || resJson);
          setEmailSent(false);
        } else {
          setEmailSent(true);
        }
      } catch (error) {
        console.error('Error sending order confirmation email:', error instanceof Error ? error.message : error);
        setEmailSent(false);
      }

      // Create a single order with all items instead of separate orders for each item
      try {
        // Prepare order data
        const orderData = {
          userId: currentUser.id,
          items: orderItemsWithDetails.map(cartItem => ({
            productId: cartItem.id,
            name: cartItem.item?.name || 'Unknown Item',
            image: cartItem.item?.image || '/images/placeholder.jpg',
            price: cartItem.item?.price || 0,
            quantity: 1
          })),
          totalAmount: orderTotal,
          status: 'pending',
          shippingAddress: shippingAddress,
          paymentMethod: paymentMethod,
          estimatedDelivery: orderDeliveryDate.toISOString()
        };

        // Create the order in the database
        const response = await fetch('/api/create-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create order');
        }

        const result = await response.json();
      } catch (error) {
        console.error('Error creating order:', error);
        // Fallback to localStorage only if database fails
        for (const cartItem of cartItems) {
          await markItemAsPurchased(currentUser.id, cartItem.id, orderId, shippingAddress, paymentMethod);
        }
      }

      // Clear the cart after successful purchase
      clearCart();
    }

    // Simulating order turnaround before final redirect to my-orders
    setTimeout(() => {
      router.push('/dashboard/my-orders');
    }, 12000);
  };

  if (orderPlaced) {
    if (!showSuccessCard) {
      // Stage 1: Success animation
      return (
        <div className="bg-amber-50 min-h-screen flex items-center justify-center py-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="flex flex-col items-center justify-center p-8"
          >
            <img
              src="/done.gif"
              alt="Payment Complete"
              className="w-48 h-48 object-contain mix-blend-multiply"
            />
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.5 }}
              className="mt-6 text-3xl font-bold text-gray-900"
            >
              Payment Complete!
            </motion.h2>
          </motion.div>
        </div>
      );
    }

    // Stage 2: Success Card
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="bg-white rounded-xl shadow-xl p-12 text-center max-w-md w-full border border-amber-100"
        >
          <div className="mx-auto flex items-center justify-center mb-4">
            <img
              src="/images/done.gif"
              alt="Success"
              className="w-32 h-32 object-contain"
              onError={(e) => {
                // Fallback to SVG if gif is missing
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = `
                  <div class="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                `;
              }}
            />
          </div>
          <h3 className="mt-4 text-2xl font-bold text-gray-900">Order Placed Successfully</h3>
          <p className="mt-2 text-gray-600">
            Thank you for your purchase. Your order will be delivered within 1 month.
          </p>

          {/* Order Items Summary */}
          <div className="mt-6 bg-amber-50 rounded-lg p-4 text-left border border-amber-100">
            <h4 className="font-semibold text-amber-900 mb-3">Order Items:</h4>
            <div className="space-y-3">
              {orderDetails?.items.map((cartItem: any) => (
                <div key={cartItem.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <img
                      src={cartItem.item?.image || "/images/placeholder.jpg"}
                      alt={cartItem.item?.name}
                      className="w-10 h-10 rounded-md object-cover flex-shrink-0"
                    />
                    <span className="text-gray-900 font-medium truncate" title={cartItem.item?.name}>
                      {cartItem.item?.name} x 1
                    </span>
                  </div>
                  <span className="text-gray-900 font-semibold ml-4 flex-shrink-0">
                    {formatCurrency(cartItem.item?.price || 0)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-amber-200 mt-3 pt-3 flex justify-between font-bold text-gray-900">
              <span>Total:</span>
              <span>{orderDetails ? formatCurrency(orderDetails.total) : 'Calculating...'}</span>
            </div>
          </div>

          <div className="mt-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border border-amber-100">
            <p className="text-lg font-bold text-amber-900">Order Total: {orderDetails ? formatCurrency(orderDetails.total) : 'Calculating...'}</p>
            <p className="text-gray-700 font-medium mt-2">Order #ANT-{Math.floor(1000 + Math.random() * 9000)}</p>
            {/* Show estimated delivery date */}
            <p className="text-gray-600 mt-1">
              Estimated Delivery: {orderDetails?.deliveryDate ? orderDetails.deliveryDate.toLocaleDateString() : 'Calculating...'}
            </p>
            <p className="text-gray-600 mt-1">
              Payment Method: <span className="font-medium">{orderDetails?.paymentMethod}</span>
            </p>
          </div>
          {emailSent === true && (
            <p className="mt-4 text-sm font-medium text-green-700 bg-green-50 py-2 px-3 rounded-lg">
              A confirmation email has been sent to {currentUser?.email || 'your registered email address'}.
            </p>
          )}
          {emailSent === false && (
            <p className="mt-4 text-sm font-medium text-red-600 bg-red-50 py-2 px-3 rounded-lg">
              We could not send the confirmation email right now. Your order is placed.
            </p>
          )}
        </motion.div>
      </div>
    );
  }

  // Force refresh function
  const forceRefreshAddress = () => {
    try {
      const userDataStr = localStorage.getItem('userData');
      if (userDataStr) {
        const userData = JSON.parse(userDataStr);
        setCurrentUser(userData);
        if (userData && userData.address) {
          setNewAddress(userData.address);
        }
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  return (
    <div className="bg-amber-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-amber-900">Checkout</h1>
          <button
            onClick={() => {
              // Force refresh user data
              try {
                const userDataStr = localStorage.getItem('userData');
                if (userDataStr) {
                  const userData = JSON.parse(userDataStr);
                  setCurrentUser(userData);
                  if (userData?.address) {
                    setNewAddress(userData.address);
                  }
                }
              } catch (error) {
                console.error('Error refreshing user data:', error);
              }
            }}
            className="text-sm bg-amber-100 hover:bg-amber-200 text-amber-800 px-3 py-1 rounded-lg"
          >
            Refresh Address
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-amber-900 mb-6">Shipping Information</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Select Delivery Address</h3>

                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        id="address-default"
                        name="address"
                        type="radio"
                        checked={selectedAddress === 'default'}
                        onChange={() => setSelectedAddress('default')}
                        className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                      />
                      <label htmlFor="address-default" className="ml-3 block text-gray-700">
                        <span className="block font-medium">Default Address</span>
                        <span className="block text-sm">
                          {(() => {
                            if (currentUser?.address && currentUser.address.trim() !== '') {
                              return currentUser.address;
                            }
                            return '123 Heritage Lane, Antique District, AD 10001';
                          })()}
                        </span>

                      </label>
                    </div>

                    <div className="flex items-center">
                      <input
                        id="address-new"
                        name="address"
                        type="radio"
                        checked={selectedAddress === 'new'}
                        onChange={() => setSelectedAddress('new')}
                        className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                      />
                      <label htmlFor="address-new" className="ml-3 block text-gray-700">
                        <span className="block font-medium">Add New Address</span>
                      </label>
                    </div>

                    {selectedAddress === 'new' && (
                      <div className="ml-7 space-y-3">
                        <textarea
                          value={newAddress}
                          onChange={(e) => setNewAddress(e.target.value)}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 bg-white"
                          placeholder="Enter your full address"
                        />
                        <button
                          onClick={async () => {
                            if (!newAddress || newAddress.trim() === '') {
                              showAlert('Missing Address', 'Please enter an address first', 'warning');
                              return;
                            }

                            setIsAddingAddress(true);
                            try {
                              // Update user data in localStorage
                              const updatedUser = { ...currentUser, address: newAddress.trim() };
                              setUserData(updatedUser);
                              setCurrentUser(updatedUser);

                              // Persist to server
                              await fetch('/api/update-user', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  userId: currentUser.id,
                                  address: newAddress.trim()
                                }),
                              });

                              showAlert('Success', 'Address updated successfully!', 'success');
                              // Switch back to default address
                              setSelectedAddress('default');
                              setNewAddress('');
                            } catch (error) {
                              console.error('Error updating address:', error);
                              showAlert('Update Failed', 'Failed to update address. Please try again.', 'error');
                            } finally {
                              setIsAddingAddress(false);
                            }
                          }}
                          disabled={isAddingAddress || !newAddress || newAddress.trim() === ''}
                          className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 flex items-center gap-2"
                        >
                          {isAddingAddress ? (
                            <>
                              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Updating...
                            </>
                          ) : (
                            <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Add Address
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>

                  <div className="space-y-4">

                    <div className="space-y-4">
                      <div className={`flex items-center ${total > 500000 ? 'opacity-60' : ''}`}>
                        <input
                          id="payment-razorpay"
                          name="payment"
                          type="radio"
                          checked={paymentMethod === 'Razorpay'}
                          onChange={() => setPaymentMethod('Razorpay')}
                          disabled={total > 500000}
                          className="h-4 w-4 text-amber-600 focus:ring-amber-500 disabled:cursor-not-allowed"
                        />
                        <label htmlFor="payment-razorpay" className={`ml-3 block text-gray-700 ${total > 500000 ? 'cursor-not-allowed' : ''}`}>
                          <span className="block font-medium">Online Payment (Razorpay)</span>
                          <span className="block text-sm text-gray-500">Secure payment with Cards, UPI, Netbanking, etc.</span>
                        </label>
                      </div>

                      {total > 500000 && (
                        <div className="ml-7 p-2 bg-amber-50 border border-amber-200 rounded-lg text-[10px] sm:text-xs text-amber-900 font-medium animate-in fade-in slide-in-from-top-1 duration-300">
                          <span className="flex items-center gap-1.5">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Your amout is more than 5 lakh please pay with card
                          </span>
                        </div>
                      )}

                      <div className="flex items-center">
                        <input
                          id="payment-card"
                          name="payment"
                          type="radio"
                          checked={paymentMethod === 'Card'}
                          onChange={() => setPaymentMethod('Card')}
                          className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                        />
                        <label htmlFor="payment-card" className="ml-3 block text-gray-700">
                          <span className="block font-medium">Credit/Debit Card</span>
                          <span className="block text-sm text-gray-500">Direct card payment via internet banking</span>
                        </label>
                      </div>
                    </div>

                    {paymentMethod === 'Card' && (
                      <div className="mt-4 ml-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Card Number (16 Digits)
                          </label>
                          <input
                            type="text"
                            maxLength={16}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 text-gray-900 bg-white"
                            placeholder="0000 0000 0000 0000"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Bank Name
                          </label>
                          <select
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 text-gray-900 bg-white"
                          >
                            <option value="">Select your bank</option>
                            <option value="State Bank of India">State Bank of India</option>
                            <option value="HDFC Bank">HDFC Bank</option>
                            <option value="ICICI Bank">ICICI Bank</option>
                            <option value="Axis Bank">Axis Bank</option>
                            <option value="Punjab National Bank">Punjab National Bank</option>
                            <option value="Bank of Baroda">Bank of Baroda</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry (MM/YY)
                          </label>
                          <input
                            type="text"
                            maxLength={5}
                            value={expiry}
                            onChange={(e) => {
                              // Automatically format MM/YY and block letters
                              let val = e.target.value.replace(/\D/g, '');
                              if (val.length > 2) {
                                val = val.substring(0, 2) + '/' + val.substring(2, 4);
                              }
                              setExpiry(val);
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 text-gray-900 bg-white"
                            placeholder="MM/YY"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            CVV (3 Digits)
                          </label>
                          <input
                            type="text"
                            maxLength={3}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 text-gray-900 bg-white"
                            placeholder="123"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold text-amber-900 mb-6">Order Items</h2>

              <div className="divide-y divide-gray-200">
                {cartItemsWithDetails.map((cartItem) => (
                  <div key={cartItem.id} className="py-4 flex">
                    <div className="relative aspect-video overflow-hidden rounded-xl w-16 h-16 flex-shrink-0">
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
                    </div>

                    <div className="ml-4 flex-1">
                      <div className="flex justify-between">
                        <h3 className="text-gray-900 font-medium">{cartItem.item?.name}</h3>
                        <p className="text-gray-900 font-medium">
                          {formatCurrency(cartItem.item?.price || 0)}
                        </p>
                      </div>
                      <p className="text-gray-500 text-sm mt-1">{cartItem.item?.era}</p>
                      <p className="text-gray-500 text-sm mt-1">Unique Antique Item</p>
                    </div>
                  </div>
                ))}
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
                onClick={handlePlaceOrder}
                disabled={
                  isProcessing ||
                  !currentUser ||
                  cartItems.length === 0 ||
                  (selectedAddress === 'new' && (!newAddress || newAddress.trim() === ''))
                }
                className={`mt-6 w-full font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center ${currentUser &&
                  !isProcessing &&
                  cartItems.length > 0 &&
                  !(selectedAddress === 'new' && (!newAddress || newAddress.trim() === ''))
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
              >
                {isProcessing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>

              {checkoutError && (
                <p className="mt-2 text-sm text-red-600 text-center">
                  {checkoutError}
                </p>
              )}

              {!currentUser && (
                <p className="mt-2 text-sm text-red-600 text-center">
                  Please log in to place an order
                </p>
              )}

              {/* Razorpay Information Note removed as per request */}

              <p className="mt-4 text-xs text-gray-500 text-center">
                By placing your order, you agree to GoldenEra's privacy policy and terms of service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}