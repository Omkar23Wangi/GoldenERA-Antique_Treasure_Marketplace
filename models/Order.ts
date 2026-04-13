import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface IOrder extends Document {
  userId: string;
  items: IOrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: string;
  paymentMethod: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  cancelled?: boolean; // Add cancelled field
  isNewUpdate?: boolean; // Add field for notifications
  statusHistory?: { status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'; timestamp: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema: Schema = new Schema({
  productId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
});

const OrderSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    items: [OrderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
          required: true,
        },
        timestamp: { type: Date, required: true },
      },
    ],
    shippingAddress: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
      required: true,
    },
    trackingNumber: {
      type: String,
    },
    estimatedDelivery: {
      type: String,
    },
    cancelled: {
      type: Boolean,
      default: false,
    },
    isNewUpdate: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'orders',
  }
);

// Fix for Next.js hot reloading issue
// Check if the model already exists, otherwise create a new one
// Ensure mongoose.models is defined before accessing it
const Order = (mongoose.models && mongoose.models.Order) || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;