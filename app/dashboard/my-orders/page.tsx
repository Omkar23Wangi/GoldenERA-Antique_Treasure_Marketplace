"use client";

import { useState, useEffect } from 'react';
import { formatCurrency } from '../../../lib/utils';
import { getUserData } from '../../../lib/auth';
import { usePopup } from '@/lib/PopupContext';
import { Skeleton, OrderItemSkeleton } from '../../../components/Skeleton';
import { getPurchasesForUser, cancelOrder } from '../../../lib/userPurchases';
import { getOrderById } from '../../../lib/orderService';
import { antiqueItems } from '../all-items/itemsData';

export default function MyOrdersPage() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'>('all');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [fund, setFund] = useState([])
  const { showAlert, showConfirm } = usePopup();

  useEffect(() => {
    document.title = "My Orders | Golden ERA";

  }, []);

  // Get current user data and their purchases
  useEffect(() => {
    const userData = getUserData();
    setCurrentUser(userData);

    // Get user's purchases and create order objects
    if (userData) {
      loadUserOrders(userData.id);
    } else {
      setLoading(false);
    }

  }, []);

  const loadUserOrders = async (userId: string) => {
    setLoading(true);
    try {
      // Fetch orders directly from the database instead of using localStorage
      const response = await fetch(`/api/user-orders?userId=${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const { orders } = await response.json();

      // Normalize the order structure to ensure consistent keys
      const normalizedOrders = orders.map((order: any) => ({
        id: order._id, // Use _id from MongoDB
        _id: order._id, // Keep the original _id for database operations
        date: order.createdAt || order.date,
        items: order.items.map((item: any) => ({
          id: item.productId || item.id,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity || 1
        })),
        total: order.totalAmount !== undefined ? order.totalAmount : (order.total || 0),
        status: order.status,
        estimatedDelivery: order.estimatedDelivery,
        cancelled: order.cancelled || false,
        paymentMethod: order.paymentMethod,
        trackingNumber: order.trackingNumber,
        statusHistory: order.statusHistory || []
      }));

      setUserOrders(normalizedOrders);
    } catch (error) {
      console.error('Error loading user orders:', error);
      // Fallback to previous method
      const userPurchases = await getPurchasesForUser(userId);

      // Group purchases by orderId to create orders
      const orderMap: Record<string, any> = {};

      userPurchases.forEach(purchase => {
        const item = antiqueItems.find(i => i.id === purchase.itemId);
        if (item) {
          if (!orderMap[purchase.orderId]) {
            // Calculate estimated delivery date (1 month from purchase date)
            const purchaseDate = new Date(purchase.purchaseDate);
            const estimatedDelivery = new Date(purchaseDate);
            estimatedDelivery.setMonth(estimatedDelivery.getMonth() + 1);

            orderMap[purchase.orderId] = {
              id: purchase.orderId,
              date: purchase.purchaseDate,
              items: [],
              total: 0,
              status: purchase.cancelled ? 'cancelled' : 'pending', // Set status based on cancelled flag
              estimatedDelivery: estimatedDelivery.toISOString(),
              cancelled: purchase.cancelled || false,
              paymentMethod: 'cod' // Default, will be updated from database
            };
          }

          // Add item to order (even if cancelled, to show the order details)
          const orderItem = {
            id: item.id,
            name: item.name,
            image: item.image,
            price: item.price,
            quantity: 1
          };

          orderMap[purchase.orderId].items.push(orderItem);
          orderMap[purchase.orderId].total += item.price;

          // If any purchase in the order is cancelled, mark the whole order as cancelled
          if (purchase.cancelled) {
            orderMap[purchase.orderId].cancelled = true;
            orderMap[purchase.orderId].status = 'cancelled';
          }
        }
      });

      // Convert order map to array
      const orders = Object.values(orderMap);
      setUserOrders(orders);
    } finally {
      setLoading(false);
    }

  };

  const getStatusColor = (status: any) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: any) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'confirmed': return 'Confirmed';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';

      default: return status;
    }
  };

  // Add a function to get payment method text
  const getPaymentMethodText = (paymentMethod: string) => {
    switch (paymentMethod) {
      case 'cod': return 'Cash on Delivery';
      case 'card': return 'Credit/Debit Card';
      default: return paymentMethod || 'Not specified';
    }
  };



  const handleCancelOrder = async (orderId: string) => {

    if (!currentUser) {
      showAlert('Login Required', 'You must be logged in to cancel an order.', 'info');
      return;
    }

    if (!orderId) {
      showAlert('Error', 'Invalid order ID.', 'error');
      return;
    }

    showConfirm(
      'Cancel Order',
      'Are you sure you want to cancel this order? This action cannot be undone.',
      async () => {
        setCancellingOrderId(orderId);

        try {
          // Find the order details before calling the API
          const orderToCancel = userOrders.find(order => (order.id || order._id) === orderId);
          if (!orderToCancel) {
            throw new Error('Order details not found');
          }

          // Update order status via API (server-side DB update)
          const statusUpdate = await fetch('/api/update-order-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId,
              status: 'cancelled',
              userEmail: currentUser.email,
              orderDetails: {
                items: orderToCancel.items,
                total: orderToCancel.total,
                paymentMethod: orderToCancel.paymentMethod,
                trackingNumber: orderToCancel.trackingNumber,
              },
            }),
          });

          if (!statusUpdate.ok) {
            const err = await statusUpdate.json().catch(() => ({}));
            throw new Error(err?.error || 'Failed to cancel order');
          }

          // Delay briefly to ensure DB update propagates
          await new Promise(resolve => setTimeout(resolve, 400));

          // Refresh orders
          await loadUserOrders(currentUser.id);

          // Show success message
          showAlert('Order Cancelled', 'Your order have been cancelled successfully!', 'success');
        } catch (error) {
          console.error('Error cancelling order:', error);
          showAlert('Cancellation Failed', (error instanceof Error ? error.message : 'Unknown error'), 'error');
        } finally {
          setCancellingOrderId(null);
        }
      },
      'confirm'
    );
  };

  const filteredOrders = filter === 'all'
    ? userOrders
    : userOrders.filter(order => order.status === filter);


  // If user is not logged in, show a message
  if (!currentUser) {
    return (
      <div className="bg-amber-50 min-h-full flex items-center justify-center py-12">
        <div className="bg-white rounded-xl shadow p-12 text-center max-w-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Please Log In</h3>
          <p className="mt-2 text-gray-500">
            You need to be logged in to view your orders.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 min-h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-amber-900">My Orders</h1>
        <p className="text-gray-600 mt-2">Track your antique purchases and delivery status</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 md:p-6 mb-8">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'all'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            All Orders
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'pending'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('confirmed')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'confirmed'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            Confirmed
          </button>
          <button
            onClick={() => setFilter('shipped')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'shipped'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            Shipped
          </button>
          <button
            onClick={() => setFilter('delivered')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'delivered'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            Delivered
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`px-2 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs md:text-sm font-medium ${filter === 'cancelled'
              ? 'bg-amber-600 text-white'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <OrderItemSkeleton key={i} />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No orders found</h3>
          <p className="mt-2 text-gray-500">
            You don't have any orders matching this filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div key={order.id || order._id} className="bg-white rounded-xl shadow overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Order #{order.id || order._id}</h3>
                    <p className="text-gray-500 text-sm mt-1">Placed on {order.date ? new Date(order.date).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div className="mt-4 md:mt-0 flex flex-col items-start md:items-end">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>

                    <p className="text-lg font-bold text-amber-700 mt-2">{formatCurrency(order.total || 0)}</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Items */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Items</h4>
                    <div className="space-y-4">
                      {order.items && order.items.map((item: any, index: number) => (
                        <div key={item.id || index} className="flex">
                          <div className="relative aspect-video overflow-hidden rounded-xl w-16 h-16 flex-shrink-0">
                            <img
                              src={item.image || "/images/placeholder.jpg"}
                              alt={item.name || "Unknown Item"}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback to placeholder if image doesn't load
                                const target = e.target as HTMLImageElement;
                                target.src = "/images/placeholder.jpg";
                              }}
                            />
                          </div>
                          <div className="ml-4">
                            <h5 className="font-medium text-gray-900">{item.name || 'Unknown Item'}</h5>
                            <p className="text-gray-500 text-sm">
                              {item.quantity > 1 ? `Qty: ${item.quantity}` : 'Unique Antique Item'}
                            </p>
                            <p className="text-amber-700 font-medium">
                              {formatCurrency((item.price || 0) * (item.quantity || 1))}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tracking Information */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-3">Tracking Information</h4>
                    {/* Status Timeline */}
                    {order.statusHistory && order.statusHistory.length > 0 && (
                      <div className="mb-4">
                        <div className="space-y-2">
                          {order.statusHistory.map((entry: any, idx: number) => (
                            <div key={idx} className="flex items-center">
                              <div className={`h-2 w-2 rounded-full mr-3 ${entry.status === 'delivered' ? 'bg-green-500' : entry.status === 'shipped' ? 'bg-indigo-500' : entry.status === 'confirmed' ? 'bg-blue-500' : entry.status === 'cancelled' ? 'bg-red-500' : 'bg-gray-400'}`}></div>
                              <div className="text-sm text-gray-800">
                                {getStatusText(entry.status)}
                                <span className="ml-2 text-gray-500">{new Date(entry.timestamp).toLocaleString()}</span>
                              </div>
                            </div>
                          ))}
                          {order.status === 'cancelled' && order.paymentMethod === 'Card' && (() => {
                            const cancelledEntry = order.statusHistory?.find((entry: any) => entry.status === 'cancelled');
                            const cancelledTime = cancelledEntry ? new Date(cancelledEntry.timestamp).getTime() : 0;
                            const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;
                            const isRefunded = cancelledTime > 0 && (Date.now() - cancelledTime) > threeDaysInMs;

                            return isRefunded ? (
                              <span className="mt-1 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                                Refunded Successfully
                              </span>
                            ) : (
                              <span className="mt-1 px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-semibold animate-pulse">
                                Refund Processing
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                    {order.status === 'shipped' ? (
                      <div className="space-y-3">
                        <div className="bg-blue-50 rounded-lg p-4">
                          <div className="flex">
                            <div className="flex-shrink-0">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                              </svg>
                            </div>
                            <div className="ml-3">
                              <p className="text-sm text-blue-800">
                                Shipped
                              </p>
                            </div>
                          </div>
                        </div>
                        {order.trackingNumber && (
                          <div>
                            <p className="text-sm text-gray-500">Tracking Number</p>
                            <p className="font-mono text-gray-900">{order.trackingNumber}</p>
                          </div>
                        )}
                        {order.estimatedDelivery && (
                          <div>
                            <p className="text-sm text-gray-500">Estimated Delivery</p>
                            <p className="text-gray-900">{order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'N/A'}</p>
                          </div>
                        )}
                        {/* Show payment method */}
                        <div>
                          <p className="text-sm text-gray-500">Payment Method</p>
                          <p className="text-gray-900">{getPaymentMethodText(order.paymentMethod)}</p>
                        </div>
                      </div>
                    ) : order.status === 'delivered' ? (
                      <div className="bg-green-50 rounded-lg p-4">
                        <div className="flex">
                          <div className="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-green-800">
                              Delivered on {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                        </div>
                        {/* Show payment method */}
                        <div className="mt-2">
                          <p className="text-sm text-gray-500">Payment Method</p>
                          <p className="text-gray-900">{getPaymentMethodText(order.paymentMethod)}</p>
                        </div>
                      </div>
                    ) : order.status === 'cancelled' ? (
                      <div className="bg-red-50 rounded-lg p-4">
                        <div className="flex">
                          <div className="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-red-800">
                              This order has been cancelled
                            </p>
                            <p className="text-sm text-red-800">
                              Your Payment Will be Refunded within 2-3 business days
                            </p>
                            <p className="text-sm text-red-600 mt-1">
                              The items have been made available for purchase again
                            </p>
                            {/* Show payment method for cancelled orders */}
                            <p className="text-sm text-red-600 mt-1">
                              Payment Method: {getPaymentMethodText(order.paymentMethod)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex">
                          <div className="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-gray-800">
                              {order.status === 'pending'
                                ? 'Order is being processed'
                                : order.status === 'confirmed'
                                  ? 'Order confirmed, preparing for shipment'
                                  : 'Order details will be updated soon'}
                            </p>
                            {/* Show estimated delivery date */}
                            {order.estimatedDelivery && (
                              <p className="text-sm text-gray-600 mt-1">
                                Estimated delivery: {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'N/A'}
                              </p>
                            )}
                            {/* Show payment method */}
                            <p className="text-sm text-gray-600 mt-1">
                              Payment Method: {getPaymentMethodText(order.paymentMethod)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Cancel Order Button - only show for non-cancelled orders */}
                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <div className="mt-6">
                        <button
                          onClick={() => handleCancelOrder(order.id || order._id)}
                          disabled={cancellingOrderId === (order.id || order._id)}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                        >
                          {cancellingOrderId === (order.id || order._id) ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Cancelling...
                            </>
                          ) : (
                            'Cancel Order'
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-6 bg-amber-50 rounded-lg p-4">
                <p className="text-lg font-medium text-amber-900">Order Total: {formatCurrency(order.total || 0)}</p>
                <p className="text-gray-600 mt-1">Order #{order.id || order._id}</p>
                {/* Show estimated delivery date */}
                <p className="text-gray-600 mt-1">
                  Estimated Delivery: {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'N/A'}
                </p>
                <p className="text-gray-600 mt-1">
                  Payment Method: {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod === 'card' ? 'Credit/Debit Card' : order.paymentMethod || 'Not specified'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function paymentMethod(arg0: string) {
  throw new Error('Function not implemented.');
}
