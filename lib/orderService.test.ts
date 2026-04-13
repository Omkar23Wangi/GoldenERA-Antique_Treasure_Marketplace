import mongoose from 'mongoose';
import { createOrder, getOrdersForUser, cancelOrder } from './orderService';
import Order from '../models/Order';

// Mock MongoDB connection
jest.mock('./mongodb', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(undefined)
}));

describe('Order Service', () => {
  beforeAll(async () => {
    // Connect to MongoDB memory server for testing
    await mongoose.connect('mongodb://localhost:27017/test');
  });

  afterAll(async () => {
    // Clean up database and close connection
    await Order.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await Order.deleteMany({});
  });

  test('should create a new order', async () => {
    const orderData = {
      userId: 'user123',
      items: [
        {
          productId: 'product123',
          name: 'Test Product',
          image: '/images/test.jpg',
          price: 100,
          quantity: 1
        }
      ],
      totalAmount: 100,
      status: 'pending' as const,
      shippingAddress: '123 Test Street',
      paymentMethod: 'cod'
    };

    const order = await createOrder(orderData);
    
    expect(order).toBeDefined();
    expect(order.userId).toBe('user123');
    expect(order.items).toHaveLength(1);
    expect(order.totalAmount).toBe(100);
    expect(order.status).toBe('pending');
  });

  test('should get orders for a specific user', async () => {
    // Create test orders
    await createOrder({
      userId: 'user123',
      items: [
        {
          productId: 'product123',
          name: 'Test Product',
          image: '/images/test.jpg',
          price: 100,
          quantity: 1
        }
      ],
      totalAmount: 100,
      status: 'pending' as const,
      shippingAddress: '123 Test Street',
      paymentMethod: 'cod'
    });

    await createOrder({
      userId: 'user456',
      items: [
        {
          productId: 'product456',
          name: 'Another Product',
          image: '/images/another.jpg',
          price: 200,
          quantity: 1
        }
      ],
      totalAmount: 200,
      status: 'pending' as const,
      shippingAddress: '456 Another Street',
      paymentMethod: 'cod'
    });

    const orders = await getOrdersForUser('user123');
    
    expect(orders).toHaveLength(1);
    expect(orders[0].userId).toBe('user123');
  });

  test('should cancel an order', async () => {
    // Create a test order
    const order = await createOrder({
      userId: 'user123',
      items: [
        {
          productId: 'product123',
          name: 'Test Product',
          image: '/images/test.jpg',
          price: 100,
          quantity: 1
        }
      ],
      totalAmount: 100,
      status: 'pending' as const,
      shippingAddress: '123 Test Street',
      paymentMethod: 'cod'
    });

    // Cancel the order
    const cancelledOrder = await cancelOrder((order as any)._id.toString(), 'user123');
    
    expect(cancelledOrder).toBeDefined();
    expect(cancelledOrder?.status).toBe('cancelled');
    expect(cancelledOrder?.cancelled).toBe(true);
  });
});