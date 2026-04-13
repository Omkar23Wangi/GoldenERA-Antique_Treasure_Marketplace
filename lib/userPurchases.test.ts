import { getUserPurchases, saveUserPurchases, getPurchasesForUser, hasUserPurchasedItem, markItemAsPurchased, cancelOrder, clearAllPurchases } from './userPurchases';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  
  return {
    getItem(key: string) {
      return store[key] || null;
    },
    setItem(key: string, value: string) {
      store[key] = value.toString();
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      store = {};
    }
  };
})();

// Set up mock before each test
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true
});

describe('userPurchases', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    clearAllPurchases();
  });

  test('should save and retrieve user purchases', async () => {
    const purchases = [
      {
        userId: 'user1',
        itemId: 'item1',
        orderId: 'order1',
        purchaseDate: '2023-01-01',
      }
    ];
    
    saveUserPurchases(purchases);
    const retrievedPurchases = await getUserPurchases();
    
    expect(retrievedPurchases).toEqual(purchases);
  });

  test('should get purchases for a specific user', async () => {
    const purchases = [
      {
        userId: 'user1',
        itemId: 'item1',
        orderId: 'order1',
        purchaseDate: '2023-01-01',
      },
      {
        userId: 'user2',
        itemId: 'item2',
        orderId: 'order2',
        purchaseDate: '2023-01-02',
      }
    ];
    
    saveUserPurchases(purchases);
    const user1Purchases = await getPurchasesForUser('user1');
    
    expect(user1Purchases).toHaveLength(1);
    if (user1Purchases.length > 0) {
      expect(user1Purchases[0].userId).toBe('user1');
    }
  });

  test('should mark an item as purchased', async () => {
    // Mock the database save operation
    jest.mock('../models/Order', () => {
      return {
        __esModule: true,
        default: jest.fn().mockImplementation(() => {
          return {
            save: jest.fn().mockResolvedValue({})
          };
        })
      };
    });
    
    await markItemAsPurchased('user1', 'item1', 'order1');
    
    const purchases = await getUserPurchases();
    expect(purchases).toHaveLength(1);
    if (purchases.length > 0) {
      expect(purchases[0].userId).toBe('user1');
      expect(purchases[0].itemId).toBe('item1');
      expect(purchases[0].orderId).toBe('order1');
    }
  });

  test('should check if user has purchased an item', async () => {
    // Mock the database operations
    jest.mock('../models/Order', () => {
      return {
        __esModule: true,
        default: {
          find: jest.fn().mockResolvedValue([])
        }
      };
    });
    
    await markItemAsPurchased('user1', 'item1', 'order1');
    
    const hasPurchased = await hasUserPurchasedItem('user1', 'item1');
    const hasNotPurchased = await hasUserPurchasedItem('user1', 'item2');
    
    expect(hasPurchased).toBe(true);
    expect(hasNotPurchased).toBe(false);
  });

  test('should cancel an order', async () => {
    // Mock the database operations
    jest.mock('../models/Order', () => {
      return {
        __esModule: true,
        default: {
          findOneAndUpdate: jest.fn().mockResolvedValue({
            status: 'cancelled',
            cancelled: true
          })
        }
      };
    });
    
    // First, mark an item as purchased
    await markItemAsPurchased('user1', 'item1', 'order1');
    
    // Verify the item is purchased
    let hasPurchased = await hasUserPurchasedItem('user1', 'item1');
    expect(hasPurchased).toBe(true);
    
    // Cancel the order
    await cancelOrder('order1', 'user1');
    
    // Verify the item is no longer considered purchased
    hasPurchased = await hasUserPurchasedItem('user1', 'item1');
    expect(hasPurchased).toBe(false);
    
    // Verify the purchase is marked as cancelled in localStorage
    const purchases = await getUserPurchases();
    expect(purchases).toHaveLength(1);
    if (purchases.length > 0) {
      expect(purchases[0].cancelled).toBe(true);
    }
  });
});