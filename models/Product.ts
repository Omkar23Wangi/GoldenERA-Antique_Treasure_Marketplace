import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  image: string;
  price: number;
  discount?: number;
  history: string;
  ownedBy: string;
  whenCreated: string;
  era: string;
  category: string;
  material: string;
  dimensions: string;
  condition: string;
  authenticity: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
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
    discount: {
      type: Number,
    },
    history: {
      type: String,
      required: true,
    },
    ownedBy: {
      type: String,
      required: true,
    },
    whenCreated: {
      type: String,
      required: true,
    },
    era: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    material: {
      type: String,
      required: true,
    },
    dimensions: {
      type: String,
      required: true,
    },
    condition: {
      type: String,
      required: true,
    },
    authenticity: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);