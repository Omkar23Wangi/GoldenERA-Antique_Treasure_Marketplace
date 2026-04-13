"use client";

import { useState, useEffect, useRef } from 'react';
import { usePopup } from '@/lib/PopupContext';

export default function AdminOrdersPage() {
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const topScrollbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Orders Management | Golden ERA";
  }, []);

  // Load orders from database
  useEffect(() => {
    loadOrders();
  }, []);

  // Synchronize top and bottom scrollbars
  useEffect(() => {
    const topScrollbar = topScrollbarRef.current;
    const bottomTable = tableRef.current;

    if (topScrollbar && bottomTable) {
      const handleTopScroll = () => {
        bottomTable.scrollLeft = topScrollbar.scrollLeft;
      };

      const handleBottomScroll = () => {
        topScrollbar.scrollLeft = bottomTable.scrollLeft;
      };

      topScrollbar.addEventListener('scroll', handleTopScroll);
      bottomTable.addEventListener('scroll', handleBottomScroll);

      // Set the width of the top scrollbar content to match the table
      const syncWidth = () => {
        if (bottomTable.firstElementChild) {
          const tableWidth = bottomTable.firstElementChild.clientWidth;
          if (topScrollbar.firstElementChild) {
            (topScrollbar.firstElementChild as HTMLElement).style.width = `${tableWidth}px`;
          }
        }
      };

      // Initial sync
      syncWidth();

      // Observe changes to table width
      const resizeObserver = new ResizeObserver(syncWidth);
      if (bottomTable.firstElementChild) {
        resizeObserver.observe(bottomTable.firstElementChild);
      }

      // Cleanup
      return () => {
        topScrollbar.removeEventListener('scroll', handleTopScroll);
        bottomTable.removeEventListener('scroll', handleBottomScroll);
        resizeObserver.disconnect();
      };
    }
  }, [allOrders]);

  const { showAlert } = usePopup();

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {

      const response = await fetch('/api/admin-orders');

      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Validate data structure
      if (data.orders && Array.isArray(data.orders)) {
        setAllOrders(data.orders);
      } else {
        console.error('Admin orders page: Invalid data structure:', data);
        throw new Error('Invalid data structure received from API');
      }
    } catch (error) {
      console.error('Admin orders page: Error loading orders:', error);
      setError(error instanceof Error ? error.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingOrderId(orderId);

      // Find the order to get user email and details
      const order = allOrders.find(o => o.id === orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      const response = await fetch('/api/update-order-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          status: newStatus,
          userEmail: order.userEmail || 'user@example.com', // Use the actual user email
          orderDetails: order.items || [] // Pass the items array directly
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      const result = await response.json();

      // Update the order in the local state
      setAllOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus, cancelled: newStatus === 'cancelled' }
            : order
        )
      );

      // Show success message
      showAlert('Success!', 'Order status updated successfully.', 'success');
    } catch (error) {
      console.error('Error updating order status:', error);
      showAlert('Update Failed', error instanceof Error ? error.message : 'Unknown error', 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'confirmed': return 'Confirmed';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getStatusOptions = () => {
    return [
      { value: 'pending', label: 'Pending' },
      { value: 'confirmed', label: 'Confirmed' },
      { value: 'shipped', label: 'Shipped' },
      { value: 'delivered', label: 'Delivered' },
      { value: 'cancelled', label: 'Cancelled' }
    ];
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-full p-4 md:p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-2 border-amber-600 mx-auto"></div>
          <p className="mt-4 text-sm md:text-base text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  // Add custom scrollbar styles
  const scrollbarStyle = `
    .scrollbar-top::-webkit-scrollbar, 
    .overflow-x-auto::-webkit-scrollbar {
      height: 12px;
    }
    
    .scrollbar-top::-webkit-scrollbar-track, 
    .overflow-x-auto::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 6px;
    }
    
    .scrollbar-top::-webkit-scrollbar-thumb, 
    .overflow-x-auto::-webkit-scrollbar-thumb {
      background: #c5a576;
      border-radius: 6px;
    }
    
    .scrollbar-top::-webkit-scrollbar-thumb:hover, 
    .overflow-x-auto::-webkit-scrollbar-thumb:hover {
      background: #8B4513;
    }
  `;

  return (
    <div className="bg-gray-50 min-h-full">
      <style>{scrollbarStyle}</style>
      <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-amber-900">Order Management</h1>
          <p className="text-sm md:text-base text-gray-600 mt-1 md:mt-2">Manage and track all customer orders</p>
        </div>
        <button
          onClick={loadOrders}
          className="bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm md:text-base w-full sm:w-auto"
        >
          Refresh Orders
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {/* Top scrollbar */}
        <div
          ref={topScrollbarRef}
          className="overflow-x-auto scrollbar-top"
          style={{
            overflowY: 'hidden',
            height: '17px',
            scrollbarWidth: 'thin'
          }}
        >
          <div style={{
            height: '1px',
            width: 'max-content',
            minWidth: '100%'
          }}></div>
        </div>

        <div ref={tableRef} className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Products
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allOrders.length > 0 ? (
                allOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <div className="text-xs md:text-sm font-medium text-gray-900">{order.id}</div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <div className="text-xs md:text-sm text-gray-900">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap max-w-[150px] md:max-w-xs">
                      <div className="text-xs md:text-sm text-gray-900 truncate">
                        {order.items && Array.isArray(order.items)
                          ? order.items.map((item: any) => item.name || item.productName || 'Unknown Item').join(', ')
                          : 'No items'}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <div className="text-xs md:text-sm text-gray-900">{order.userName}</div>
                      <div className="text-xs md:text-sm text-gray-500 hidden md:block">{order.userEmail}</div>
                      <div className="text-xs md:text-sm text-gray-500 truncate max-w-[80px] md:max-w-xs">{order.userAddress}</div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <div className="text-xs md:text-sm text-gray-900">
                        {order.itemsCount || order.items?.length || 0} items
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <div className="text-xs md:text-sm font-medium text-gray-900">
                        ₹{order.totalAmount?.toFixed()}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status || 'pending')}`}>
                        {getStatusText(order.status || 'pending')}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap text-xs md:text-sm text-gray-500">
                      <div className="flex flex-col sm:flex-row space-y-1 sm:space-y-0 sm:space-x-2">
                        <select
                          value={order.status || 'pending'}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          disabled={updatingOrderId === order.id}
                          className="border rounded px-2 py-1 text-xs md:text-sm min-w-[100px]"
                        >
                          {getStatusOptions().map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {updatingOrderId === order.id && (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600 mt-1"></div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 md:px-6 py-8 md:py-12 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 md:h-16 md:w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="mt-4 text-base md:text-lg font-medium text-gray-900">No orders found</h3>
                    <p className="mt-2 text-sm md:text-base text-gray-500">
                      There are currently no orders in the system.
                    </p>
                    <div className="mt-4 text-left bg-gray-100 p-3 md:p-4 rounded inline-block">
                      <p className="text-xs md:text-sm text-gray-600">Debug info:</p>
                      <p className="text-xs md:text-sm text-gray-600">Orders array length: {allOrders.length}</p>
                      <p className="text-xs md:text-sm text-gray-600">API returned count: {allOrders.length}</p>
                    </div>
                    <button
                      onClick={loadOrders}
                      className="mt-4 md:mt-6 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm md:text-base"
                    >
                      Refresh Orders
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 md:px-6 py-3 md:py-4 bg-gray-50 text-xs md:text-sm text-gray-500">
          Total orders: {allOrders.length}
        </div>
      </div>
    </div>
  );
}