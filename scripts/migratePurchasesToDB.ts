import { connect } from 'mongoose';
import { createOrder } from '../lib/orderService';
import { antiqueItems } from '../app/dashboard/all-items/itemsData';

// Load environment variables
require('dotenv').config();

async function migratePurchasesToDB() {
  try {
    // Connect to MongoDB
    await connect(process.env.MONGODB_URI!);
    console.log('Connected to MongoDB');

    // Get existing purchases from localStorage (this would need to be run in a browser context)
    // For demonstration purposes, we'll simulate some data
    const simulatedPurchases = [
      {
        userId: 'user1',
        itemId: 'item1',
        orderId: 'ORD-1001',
        purchaseDate: '2023-01-15T10:30:00.000Z',
        deliveryDate: '2023-02-15T10:30:00.000Z'
      },
      {
        userId: 'user1',
        itemId: 'item2',
        orderId: 'ORD-1001',
        purchaseDate: '2023-01-15T10:30:00.000Z',
        deliveryDate: '2023-02-15T10:30:00.000Z'
      },
      {
        userId: 'user2',
        itemId: 'item3',
        orderId: 'ORD-1002',
        purchaseDate: '2023-02-20T14:45:00.000Z',
        deliveryDate: '2023-03-20T14:45:00.000Z',
        cancelled: true
      }
    ];

    // Group purchases by orderId
    const orderMap: Record<string, any> = {};
    
    simulatedPurchases.forEach(purchase => {
      if (!orderMap[purchase.orderId]) {
        // Get item details
        const item = antiqueItems.find(i => i.id === purchase.itemId);
        
        orderMap[purchase.orderId] = {
          userId: purchase.userId,
          items: [],
          totalAmount: 0,
          status: purchase.cancelled ? 'cancelled' : 'pending',
          shippingAddress: 'Default Address',
          paymentMethod: 'cod',
          estimatedDelivery: purchase.deliveryDate,
          cancelled: purchase.cancelled || false,
          createdAt: new Date(purchase.purchaseDate),
          updatedAt: new Date(purchase.purchaseDate)
        };
      }
      
      // Get item details
      const item = antiqueItems.find(i => i.id === purchase.itemId);
      
      if (item && !purchase.cancelled) {
        const orderItem = {
          productId: purchase.itemId,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: 1
        };
        
        orderMap[purchase.orderId].items.push(orderItem);
        orderMap[purchase.orderId].totalAmount += item.price;
      }
      
      // If any purchase in the order is cancelled, mark the whole order as cancelled
      if (purchase.cancelled) {
        orderMap[purchase.orderId].cancelled = true;
        orderMap[purchase.orderId].status = 'cancelled';
      }
    });
    
    // Create orders in database
    const orders = Object.values(orderMap);
    
    for (const order of orders) {
      try {
        await createOrder(order);
        console.log(`Created order ${order._id || 'new order'} for user ${order.userId}`);
      } catch (error) {
        console.error(`Error creating order for user ${order.userId}:`, error);
      }
    }
    
    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
migratePurchasesToDB();