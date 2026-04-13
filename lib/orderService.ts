import { UserPurchase } from './userPurchases';

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

/**
 * Create a new order in the database
 * @param orderData The order data to save
 * @returns The created order
 */
export async function createOrder(orderData: Partial<any>): Promise<any> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    throw new Error('Database operations should only be used server-side');
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    const order = new Order({
      ...orderData,
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
    });
    return await order.save();
  } catch (error) {
    throw error;
  }
}

/**
 * Get all orders for a specific user
 * @param userId The ID of the user
 * @returns Array of orders for the user
 */
export async function getOrdersForUser(userId: string): Promise<any[]> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return [];
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    return await Order.find({ userId }).sort({ createdAt: -1 });
  } catch (error) {
    throw error;
  }
}

/**
 * Get a specific order by ID
 * @param orderId The ID of the order
 * @returns The order or null if not found
 */
export async function getOrderById(orderId: string): Promise<any | null> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return null;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    return await Order.findById(orderId);
  } catch (error) {
    throw error;
  }
}

/**
 * Cancel an order by marking it as cancelled
 * @param orderId The ID of the order to cancel
 * @param userId The ID of the user cancelling the order
 * @returns The updated order or null if not found
 */
export async function cancelOrder(orderId: string, userId: string): Promise<any | null> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return null;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    const order = await Order.findOneAndUpdate(
      { _id: orderId, userId: userId },
      {
        status: 'cancelled',
        cancelled: true,
        $push: { statusHistory: { status: 'cancelled', timestamp: new Date() } },
      },
      { new: true }
    );

    return order;
  } catch (error) {
    throw error;
  }
}

/**
 * Get all orders (for admin)
 * @returns Array of all orders
 */
export async function getAllOrders(): Promise<any[]> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return [];
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');
    const { default: User } = await import('../models/User');

    await connectToDatabase();

    // Fetch all orders
    const orders = await Order.find().sort({ createdAt: -1 });

    // Fetch all users to create a lookup map
    const users = await User.find({}, 'name email address');
    const userMap = new Map<string, any>();
    users.forEach(user => {
      userMap.set(user._id.toString(), {
        name: user.name,
        email: user.email,
        address: user.address
      });
    });

    // Add user information to each order
    const ordersWithUserInfo = orders.map(order => {
      const user = userMap.get(order.userId.toString());
      return {
        ...order.toObject(),
        userName: user ? user.name : 'Unknown User',
        userEmail: user ? user.email : 'Unknown Email',
        userAddress: user ? user.address : 'Unknown Address'
      };
    });



    return ordersWithUserInfo;
  } catch (error) {
    console.error('Error in getAllOrders:', error);
    throw error;
  }
}

/**
 * Get total customer count
 * @returns Number of registered customers
 */
export async function getTotalCustomerCount(): Promise<number> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return 0;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: User } = await import('../models/User');

    await connectToDatabase();

    const customerCount = await User.countDocuments();
    return customerCount;
  } catch (error) {
    console.error('Error in getTotalCustomerCount:', error);
    throw error;
  }
}

/**
 * Update order status
 * @param orderId The ID of the order
 * @param status The new status
 * @returns The updated order or null if not found
 */
export async function updateOrderStatus(orderId: string, status: any): Promise<any | null> {
  // Don't connect to database in browser environment
  if (isBrowser) {
    return null;
  }

  try {
    // Dynamic import to avoid importing on client side
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    const order = await Order.findById(orderId);
    if (!order) return null;

    order.status = status;
    if (status === 'cancelled') {
      order.cancelled = true;
    }
    order.isNewUpdate = true;

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({ status, timestamp: new Date() });

    return await order.save();
  } catch (error) {
    throw error;
  }
}

/**
 * Convert UserPurchase array to IOrder format
 * @param userPurchases Array of UserPurchase objects
 * @returns Array of IOrder objects
 */
export function convertUserPurchasesToOrders(userPurchases: UserPurchase[]): any[] {
  // Group purchases by orderId
  const orderMap: Record<string, any> = {};

  userPurchases.forEach(purchase => {
    if (!orderMap[purchase.orderId]) {
      orderMap[purchase.orderId] = {
        _id: purchase.orderId,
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

    // Add item to order if not cancelled
    if (!purchase.cancelled) {
      // In a real implementation, you would fetch the actual item details
      const item = {
        productId: purchase.itemId,
        name: `Item ${purchase.itemId}`,
        image: '/images/placeholder.jpg',
        price: 0, // Price would need to be fetched from the actual item
        quantity: 1
      };

      orderMap[purchase.orderId].items.push(item);
      orderMap[purchase.orderId].totalAmount += item.price;
    }

    // If any purchase in the order is cancelled, mark the whole order as cancelled
    if (purchase.cancelled) {
      orderMap[purchase.orderId].cancelled = true;
      orderMap[purchase.orderId].status = 'cancelled';
    }
  });

  return Object.values(orderMap);
}

/**
 * Get count of orders with unread status updates for a user
 * @param userId The ID of the user
 * @returns Number of unread updates
 */
export async function getUnreadOrderCount(userId: string): Promise<number> {
  if (isBrowser) return 0;

  try {
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    return await Order.countDocuments({ userId, isNewUpdate: true });
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
}

/**
 * Mark all orders as read for a specific user
 * @param userId The ID of the user
 */
export async function markOrdersAsRead(userId: string): Promise<void> {
  if (isBrowser) return;

  try {
    const { default: connectToDatabase } = await import('./mongodb');
    const { default: Order } = await import('../models/Order');

    await connectToDatabase();

    await Order.updateMany({ userId, isNewUpdate: true }, { isNewUpdate: false });
  } catch (error) {
    console.error('Error marking orders as read:', error);
  }
}