// orderService.js — uses Drizzle + Neon Postgres (replaces Mongoose/MongoDB)
import { db } from './db/index';
import { orders, users } from './db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

/**
 * Create a new order in the database
 */
export async function createOrder(orderData) {
  const statusHistory = [{ status: 'pending', timestamp: new Date().toISOString() }];
  const [order] = await db
    .insert(orders)
    .values({
      userId: orderData.userId,
      items: orderData.items ?? [],
      totalAmount: String(orderData.totalAmount),
      status: orderData.status || 'pending',
      statusHistory: orderData.statusHistory ?? statusHistory,
      shippingAddress: orderData.shippingAddress,
      paymentMethod: orderData.paymentMethod,
      trackingNumber: orderData.trackingNumber || null,
      estimatedDelivery: orderData.estimatedDelivery || null,
      cancelled: orderData.cancelled ?? false,
      isNewUpdate: false,
    })
    .returning();
  return order;
}

/**
 * Get all orders for a specific user
 */
export async function getOrdersForUser(userId) {
  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, String(userId)))
    .orderBy(desc(orders.createdAt));
}

/**
 * Get a specific order by ID
 */
export async function getOrderById(orderId) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, parseInt(orderId, 10)))
    .limit(1);
  return order ?? null;
}

/**
 * Cancel an order by marking it as cancelled
 */
export async function cancelOrder(orderId, userId) {
  const existing = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.id, parseInt(orderId, 10)),
        eq(orders.userId, String(userId))
      )
    )
    .limit(1);

  if (!existing.length) {
    throw new Error('Order not found or does not belong to user');
  }

  if (existing[0].cancelled) return existing[0];

  const currentHistory = Array.isArray(existing[0].statusHistory)
    ? existing[0].statusHistory
    : [];
  const newHistory = [
    ...currentHistory,
    { status: 'cancelled', timestamp: new Date().toISOString() },
  ];

  const [updated] = await db
    .update(orders)
    .set({
      status: 'cancelled',
      cancelled: true,
      statusHistory: newHistory,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(orders.id, parseInt(orderId, 10)),
        eq(orders.userId, String(userId))
      )
    )
    .returning();

  return updated;
}

/**
 * Get all orders (for admin) with user information attached
 */
export async function getAllOrders() {
  const allOrders = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt));

  const allUsers = await db.select().from(users);
  const userMap = new Map();
  allUsers.forEach((u) => {
    userMap.set(String(u.id), u);
  });

  return allOrders.map((order) => {
    const u = userMap.get(String(order.userId));
    return {
      ...order,
      userName: u ? u.name : 'Unknown User',
      userEmail: u ? u.email : 'Unknown Email',
      userAddress: u ? u.address : 'Unknown Address',
    };
  });
}

/**
 * Get total customer count
 */
export async function getTotalCustomerCount() {
  const result = await db.select({ count: sql`count(*)` }).from(users);
  return Number(result[0]?.count ?? 0);
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderId, status) {
  const [existing] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, parseInt(orderId, 10)))
    .limit(1);

  if (!existing) return null;

  const currentHistory = Array.isArray(existing.statusHistory)
    ? existing.statusHistory
    : [];
  const newHistory = [
    ...currentHistory,
    { status, timestamp: new Date().toISOString() },
  ];

  const [updated] = await db
    .update(orders)
    .set({
      status,
      cancelled: status === 'cancelled' ? true : existing.cancelled,
      isNewUpdate: true,
      statusHistory: newHistory,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, parseInt(orderId, 10)))
    .returning();

  return updated;
}

/**
 * Get count of unread order updates for a user
 */
export async function getUnreadOrderCount(userId) {
  const result = await db
    .select({ count: sql`count(*)` })
    .from(orders)
    .where(and(eq(orders.userId, String(userId)), eq(orders.isNewUpdate, true)));
  return Number(result[0]?.count ?? 0);
}

/**
 * Mark all orders as read for a specific user
 */
export async function markOrdersAsRead(userId) {
  await db
    .update(orders)
    .set({ isNewUpdate: false, updatedAt: new Date() })
    .where(and(eq(orders.userId, String(userId)), eq(orders.isNewUpdate, true)));
}

/**
 * Convert UserPurchase array to IOrder format (kept for backward compatibility)
 */
export function convertUserPurchasesToOrders(userPurchases) {
  const orderMap = {};
  userPurchases.forEach((purchase) => {
    if (!orderMap[purchase.orderId]) {
      orderMap[purchase.orderId] = {
        id: purchase.orderId,
        userId: purchase.userId,
        items: [],
        totalAmount: 0,
        status: purchase.cancelled ? 'cancelled' : 'pending',
        shippingAddress: 'Default Address',
        paymentMethod: 'cod',
        cancelled: purchase.cancelled || false,
        createdAt: new Date(purchase.purchaseDate),
        updatedAt: new Date(purchase.purchaseDate),
      };
    }
    if (!purchase.cancelled) {
      const item = {
        productId: purchase.itemId,
        name: `Item ${purchase.itemId}`,
        image: '/images/placeholder.jpg',
        price: 0,
        quantity: 1,
      };
      orderMap[purchase.orderId].items.push(item);
      orderMap[purchase.orderId].totalAmount += item.price;
    }
    if (purchase.cancelled) {
      orderMap[purchase.orderId].cancelled = true;
      orderMap[purchase.orderId].status = 'cancelled';
    }
  });
  return Object.values(orderMap);
}
