// Script to seed the database with sample data for testing
const { MongoClient } = require('mongodb');

async function seedDatabase() {
  // MongoDB connection URI - update this to match your actual MongoDB setup
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/antique_store';
  
  const client = new MongoClient(uri);
  
  try {
    // Connect to MongoDB
    await client.connect();
    console.log('Connected to MongoDB successfully');
    
    const db = client.db();
    
    // Create sample users
    const usersCollection = db.collection('users');
    const sampleUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'hashed_password_here',
        address: '123 Main St, City, State 12345',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'hashed_password_here',
        address: '456 Oak Ave, Town, State 67890',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Robert Johnson',
        email: 'robert@example.com',
        password: 'hashed_password_here',
        address: '789 Pine Rd, Village, State 54321',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    const userResult = await usersCollection.insertMany(sampleUsers);
    console.log(`Inserted ${userResult.insertedCount} sample users`);
    
    // Get the inserted user IDs
    const userIds = Object.values(userResult.insertedIds);
    
    // Create sample orders
    const ordersCollection = db.collection('orders');
    const sampleOrders = [
      {
        userId: userIds[0],
        items: [
          {
            productId: 'prod_001',
            name: 'Vintage Wooden Chair',
            image: '/images/chair.jpg',
            price: 150.00,
            quantity: 1
          },
          {
            productId: 'prod_002',
            name: 'Antique Desk Lamp',
            image: '/images/lamp.jpg',
            price: 85.50,
            quantity: 2
          }
        ],
        totalAmount: 321.00,
        status: 'delivered',
        shippingAddress: '123 Main St, City, State 12345',
        paymentMethod: 'credit_card',
        cancelled: false,
        createdAt: new Date(Date.now() - 86400000 * 3), // 3 days ago
        updatedAt: new Date(Date.now() - 86400000 * 2)  // 2 days ago
      },
      {
        userId: userIds[1],
        items: [
          {
            productId: 'prod_003',
            name: 'Classic Armchair',
            image: '/images/armchair.jpg',
            price: 220.00,
            quantity: 1
          }
        ],
        totalAmount: 220.00,
        status: 'shipped',
        shippingAddress: '456 Oak Ave, Town, State 67890',
        paymentMethod: 'paypal',
        cancelled: false,
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        updatedAt: new Date(Date.now() - 43200000)  // 12 hours ago
      },
      {
        userId: userIds[2],
        items: [
          {
            productId: 'prod_004',
            name: 'Ornate Mirror',
            image: '/images/mirror.jpg',
            price: 175.00,
            quantity: 1
          },
          {
            productId: 'prod_005',
            name: 'Vintage Rug',
            image: '/images/rug.jpg',
            price: 299.99,
            quantity: 1
          }
        ],
        totalAmount: 474.99,
        status: 'pending',
        shippingAddress: '789 Pine Rd, Village, State 54321',
        paymentMethod: 'cod',
        cancelled: false,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId: userIds[0],
        items: [
          {
            productId: 'prod_006',
            name: 'Antique Clock',
            image: '/images/clock.jpg',
            price: 125.00,
            quantity: 1
          }
        ],
        totalAmount: 125.00,
        status: 'confirmed',
        shippingAddress: '123 Main St, City, State 12345',
        paymentMethod: 'credit_card',
        cancelled: false,
        createdAt: new Date(Date.now() - 86400000 * 5), // 5 days ago
        updatedAt: new Date(Date.now() - 86400000 * 4)  // 4 days ago
      },
      {
        userId: userIds[1],
        items: [
          {
            productId: 'prod_007',
            name: 'Classic Bookshelf',
            image: '/images/bookshelf.jpg',
            price: 199.99,
            quantity: 1
          }
        ],
        totalAmount: 199.99,
        status: 'cancelled',
        shippingAddress: '456 Oak Ave, Town, State 67890',
        paymentMethod: 'paypal',
        cancelled: true,
        createdAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
        updatedAt: new Date(Date.now() - 86400000)      // 1 day ago
      }
    ];
    
    const orderResult = await ordersCollection.insertMany(sampleOrders);
    console.log(`Inserted ${orderResult.insertedCount} sample orders`);
    
    console.log('Database seeding completed successfully!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seeding function
seedDatabase().catch(console.error);