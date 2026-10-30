// userPurchases.js — client-side utility (uses API calls, no direct DB access)
import { antiqueItems } from '../app/dashboard/all-items/itemsData';

const isBrowser = typeof window !== 'undefined';

/**
 * Get all user purchases from localStorage (legacy, kept for backward compatibility)
 */
export async function getUserPurchases() {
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
 * Save user purchases to localStorage
 */
export function saveUserPurchases(purchases) {
  try {
    localStorage.setItem('userPurchases', JSON.stringify(purchases));
  } catch (error) {
    console.error('Error storing user purchases in localStorage:', error);
  }
}

/**
 * Get purchases for a specific user via API endpoint
 */
export async function getPurchasesForUser(userId) {
  if (isBrowser) {
    try {
      const res = await fetch(`/api/user-orders?userId=${encodeURIComponent(userId)}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const userOrders = data.orders || [];
        const purchases = [];
        userOrders.forEach((order) => {
          const items = Array.isArray(order.items) ? order.items : [];
          items.forEach((item) => {
            purchases.push({
              userId: order.userId,
              itemId: item.productId,
              orderId: String(order.id),
              purchaseDate: String(order.createdAt),
              deliveryDate: order.estimatedDelivery,
              cancelled: order.cancelled || false,
            });
          });
        });
        const localStoragePurchases = getLocalStoragePurchasesForUser(userId);
        return [...purchases, ...localStoragePurchases];
      }
    } catch (err) {
      console.error('Error fetching purchases from API:', err);
    }
  }

  return getLocalStoragePurchasesForUser(userId);
}

function getLocalStoragePurchasesForUser(userId) {
  const allPurchases = getUserPurchasesFromLocalStorage();
  return allPurchases.filter((purchase) => purchase.userId === userId);
}

function getUserPurchasesFromLocalStorage() {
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
 * Cancel an order
 */
export async function cancelOrder(orderId, userId) {
  if (isBrowser) {
    try {
      await fetch('/api/user-orders', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, userId }),
      });
    } catch (err) {
      console.error('Error cancelling order via API:', err);
    }

    const purchases = getUserPurchasesFromLocalStorage();
    const updatedPurchases = purchases.map((purchase) => {
      if (purchase.orderId === orderId && purchase.userId === userId) {
        return { ...purchase, cancelled: true };
      }
      return purchase;
    });
    saveUserPurchases(updatedPurchases);
    return;
  }
}

/**
 * Check if a user has purchased a specific item (and it hasn't been cancelled)
 */
export async function hasUserPurchasedItem(userId, itemId) {
  const userPurchases = await getPurchasesForUser(userId);
  return userPurchases.some(
    (purchase) => purchase.itemId === itemId && !purchase.cancelled
  );
}

/**
 * Check if an item has been purchased by any user
 */
export async function isItemPurchased(itemId) {
  if (isBrowser) {
    try {
      const res = await fetch(
        `/api/purchased-items?itemId=${encodeURIComponent(itemId)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return !!data.purchased;
    } catch (err) {
      console.error('Failed to fetch purchased status from API:', err);
      const purchases = getUserPurchasesFromLocalStorage();
      return purchases.some(
        (purchase) => purchase.itemId === itemId && !purchase.cancelled
      );
    }
  }

  const purchases = getUserPurchasesFromLocalStorage();
  return purchases.some(
    (purchase) => purchase.itemId === itemId && !purchase.cancelled
  );
}

/**
 * Mark an item as purchased by a user and save
 */
export async function markItemAsPurchased(
  userId,
  itemId,
  orderId,
  shippingAddress,
  paymentMethod
) {
  const item = antiqueItems.find((i) => i.id === itemId);
  const purchaseDate = new Date();
  const deliveryDate = new Date(purchaseDate);
  deliveryDate.setMonth(deliveryDate.getMonth() + 1);

  if (isBrowser && item) {
    try {
      await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          items: [
            {
              productId: itemId,
              name: item.name,
              image: item.image,
              price: item.price,
              quantity: 1,
            },
          ],
          totalAmount: item.price,
          status: 'pending',
          shippingAddress: shippingAddress || 'Default Address',
          paymentMethod: paymentMethod || 'cod',
          estimatedDelivery: deliveryDate.toISOString(),
        }),
      });
    } catch (err) {
      console.error('Error creating order via API:', err);
    }
  }

  const purchases = getUserPurchasesFromLocalStorage();
  const newPurchase = {
    userId,
    itemId,
    orderId,
    purchaseDate: purchaseDate.toISOString(),
    deliveryDate: deliveryDate.toISOString(),
  };
  purchases.push(newPurchase);
  saveUserPurchases(purchases);
}

/**
 * Get all purchased item IDs for a user
 */
export async function getPurchasedItemIdsForUser(userId) {
  const userPurchases = await getPurchasesForUser(userId);
  return userPurchases.map((purchase) => purchase.itemId);
}

/**
 * Clear all purchase data
 */
export function clearAllPurchases() {
  localStorage.removeItem('userPurchases');
}
