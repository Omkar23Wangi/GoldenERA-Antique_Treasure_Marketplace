// Utility functions for managing user-specific purchase data
// import connectToDatabase from './mongodb'; // Move this import inside functions
// import Order, { IOrder } from '../models/Order'; // Move this import inside functions
import { antiqueItems } from '../app/dashboard/all-items/itemsData';

export interface UserPurchase {
  userId: string;
  itemId: string;
  orderId: string;
  purchaseDate: string;
  deliveryDate?: string; // Add delivery date field
  cancelled?: boolean; // Add cancelled field
}

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

/**
 * Get all user purchases from the database
 * @returns Array of UserPurchase objects
 */
export async function getUserPurchases(): Promise<UserPurchase[]> {
  // This function would fetch all purchases from the database
  // For now, we'll keep the localStorage implementation for backward compatibility
  try {
    const purchasesStr = localStorage.getItem('userPurchases');
    if (purchasesStr) {
      return JSON.parse(purchasesStr);
    }
    return [];
  } catch (error) {
    console.error('Error parsing user purchases from localStorage:', error);
    return [];
  }
}

/**
 * Save user purchases to localStorage (deprecated - use database instead)
 * @param purchases Array of UserPurchase objects
 */
export function saveUserPurchases(purchases: UserPurchase[]): void {
  try {
    localStorage.setItem('userPurchases', JSON.stringify(purchases));
  } catch (error) {
    console.error('Error storing user purchases in localStorage:', error);
  }
}

/**
 * Get purchases for a specific user from the database
 * @param userId The ID of the user
 * @returns Array of UserPurchase objects for the user
 */
export async function getPurchasesForUser(userId: string): Promise<UserPurchase[]> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return getLocalStoragePurchasesForUser(userId);
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();
    // Try to get from database first
    const orders = await Order.find({ userId });

    // Convert orders to UserPurchase format
    const purchases: UserPurchase[] = [];

    orders.forEach(order => {
      order.items.forEach((item: any) => {  // Add explicit type annotation
        purchases.push({
          userId: order.userId,
          itemId: item.productId,
          orderId: (order as any)._id.toString(),
          purchaseDate: order.createdAt.toISOString(),
          deliveryDate: order.estimatedDelivery,
          cancelled: order.cancelled || false
        });
      });
    });

    // Also get from localStorage for backward compatibility
    const localStoragePurchases = getLocalStoragePurchasesForUser(userId);

    // Combine both
    return [...purchases, ...localStoragePurchases];
  } catch (error) {
    console.error('Error getting purchases for user:', error);
    // Fallback to localStorage only
    return getLocalStoragePurchasesForUser(userId);
  }
}

/**
 * Get purchases for a specific user from localStorage (for backward compatibility)
 * @param userId The ID of the user
 * @returns Array of UserPurchase objects for the user
 */
function getLocalStoragePurchasesForUser(userId: string): UserPurchase[] {
  const allPurchases = getUserPurchasesFromLocalStorage();
  return allPurchases.filter(purchase => purchase.userId === userId);
}

/**
 * Get all user purchases from localStorage (for backward compatibility)
 * @returns Array of UserPurchase objects
 */
function getUserPurchasesFromLocalStorage(): UserPurchase[] {
  try {
    const purchasesStr = localStorage.getItem('userPurchases');
    if (purchasesStr) {
      return JSON.parse(purchasesStr);
    }
    return [];
  } catch (error) {
    console.error('Error parsing user purchases from localStorage:', error);
    return [];
  }
}

/**
 * Cancel an order by marking it as cancelled in the database
 * @param orderId The ID of the order to cancel
 * @param userId The ID of the user cancelling the order
 */
export async function cancelOrder(orderId: string, userId: string): Promise<void> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    // Fallback to localStorage only
    const purchases = getUserPurchasesFromLocalStorage();

    // Mark all purchases in this order as cancelled
    const updatedPurchases = purchases.map(purchase => {
      if (purchase.orderId === orderId && purchase.userId === userId) {
        return { ...purchase, cancelled: true };
      }
      return purchase;
    });

    saveUserPurchases(updatedPurchases);
    return;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();


    // First, find the order to verify it exists and belongs to the user
    const order = await Order.findOne({ _id: orderId, userId: userId });

    if (!order) {
      console.error('Order not found or does not belong to user:', { orderId, userId });
      throw new Error('Order not found or does not belong to user');
    }


    // Check if order is already cancelled
    if (order.cancelled) {
      return;
    }

    // Use findOneAndUpdate to ensure we're updating the correct order
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: orderId, userId: userId },
      {
        status: 'cancelled',
        cancelled: true
      },
      { new: true }
    );

    if (!updatedOrder) {
      const errorMsg = 'Failed to cancel order - update operation returned null';
      console.error(errorMsg);
      throw new Error(errorMsg);
    }


    // Also update localStorage for backward compatibility
    const purchases = getUserPurchasesFromLocalStorage();

    // Mark all purchases in this order as cancelled
    const updatedPurchases = purchases.map(purchase => {
      if (purchase.orderId === orderId && purchase.userId === userId) {
        return { ...purchase, cancelled: true };
      }
      return purchase;
    });

    saveUserPurchases(updatedPurchases);
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error; // Re-throw the error so it can be handled by the caller
  }
}

/**
 * Check if a user has purchased a specific item (and it hasn't been cancelled)
 * @param userId The ID of the user
 * @param itemId The ID of the item
 * @returns True if the user has purchased the item and it hasn't been cancelled, false otherwise
 */
export async function hasUserPurchasedItem(userId: string, itemId: string): Promise<boolean> {
  const userPurchases = await getPurchasesForUser(userId);
  return userPurchases.some(purchase => purchase.itemId === itemId && !purchase.cancelled);
}

/**
 * Check if an item has been purchased by any user (and it hasn't been cancelled)
 * @param itemId The ID of the item
 * @returns True if the item has been purchased and it hasn't been cancelled, false otherwise
 */
export async function isItemPurchased(itemId: string): Promise<boolean> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    // Query server API to get global purchased status
    try {
      const res = await fetch(`/api/purchased-items?itemId=${encodeURIComponent(itemId)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return !!data.purchased;
    } catch (err) {
      console.error('Failed to fetch purchased status from API, falling back to localStorage:', err);
      const purchases = getUserPurchasesFromLocalStorage();
      return purchases.some(purchase => purchase.itemId === itemId && !purchase.cancelled);
    }
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    // Find any order that contains this item and is not cancelled
    const order = await Order.findOne({
      'items.productId': itemId,
      cancelled: { $ne: true },
      status: { $ne: 'cancelled' }
    });

    return !!order;
  } catch (error) {
    console.error('Error checking if item is purchased:', error);
    // Fallback to localStorage only
    const purchases = getUserPurchasesFromLocalStorage();
    return purchases.some(purchase => purchase.itemId === itemId && !purchase.cancelled);
  }
}

/**
 * Mark an item as purchased by a user and save to database
 * @param userId The ID of the user
 * @param itemId The ID of the item
 * @param orderId The order ID
 * @param shippingAddress The shipping address for the order
 * @param paymentMethod The payment method used for the order
 */
export async function markItemAsPurchased(
  userId: string,
  itemId: string,
  orderId: string,
  shippingAddress?: string,
  paymentMethod?: string
): Promise<void> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    // Fallback to localStorage only
    const purchases = getUserPurchasesFromLocalStorage();

    // Calculate delivery date (1 month from purchase date)
    const purchaseDate = new Date();
    const deliveryDate = new Date(purchaseDate);
    deliveryDate.setMonth(deliveryDate.getMonth() + 1);

    const newPurchase: UserPurchase = {
      userId,
      itemId,
      orderId,
      purchaseDate: purchaseDate.toISOString(),
      deliveryDate: deliveryDate.toISOString()
    };

    purchases.push(newPurchase);
    saveUserPurchases(purchases);
    return;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();
    // Get the item details
    const item = antiqueItems.find(i => i.id === itemId);

    if (!item) {
      throw new Error(`Item with ID ${itemId} not found`);
    }

    // Calculate delivery date (1 month from purchase date)
    const purchaseDate = new Date();
    const deliveryDate = new Date(purchaseDate);
    deliveryDate.setMonth(deliveryDate.getMonth() + 1);

    // Create order data
    const orderData: Partial<any> = {
      userId,
      items: [{
        productId: itemId,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: 1
      }],
      totalAmount: item.price,
      status: 'pending',
      shippingAddress: shippingAddress || 'Default Address',
      paymentMethod: paymentMethod || 'cod',
      estimatedDelivery: deliveryDate.toISOString()
    };

    // Save to database
    const order = new Order(orderData);
    await order.save();

    // Also save to localStorage for backward compatibility
    const purchases = getUserPurchasesFromLocalStorage();

    const newPurchase: UserPurchase = {
      userId,
      itemId,
      orderId,
      purchaseDate: purchaseDate.toISOString(),
      deliveryDate: deliveryDate.toISOString()
    };

    purchases.push(newPurchase);
    saveUserPurchases(purchases);
  } catch (error) {
    console.error('Error marking item as purchased:', error);
    // Fallback to localStorage only
    const purchases = getUserPurchasesFromLocalStorage();

    // Calculate delivery date (1 month from purchase date)
    const purchaseDate = new Date();
    const deliveryDate = new Date(purchaseDate);
    deliveryDate.setMonth(deliveryDate.getMonth() + 1);

    const newPurchase: UserPurchase = {
      userId,
      itemId,
      orderId,
      purchaseDate: purchaseDate.toISOString(),
      deliveryDate: deliveryDate.toISOString()
    };

    purchases.push(newPurchase);
    saveUserPurchases(purchases);
  }
}

/**
 * Get all purchased items for a user
 * @param userId The ID of the user
 * @returns Array of item IDs that the user has purchased
 */
export async function getPurchasedItemIdsForUser(userId: string): Promise<string[]> {
  const userPurchases = await getPurchasesForUser(userId);
  return userPurchases.map(purchase => purchase.itemId);
}

/**
 * Clear all purchase data (for testing purposes)
 */
export function clearAllPurchases(): void {
  localStorage.removeItem('userPurchases');
}