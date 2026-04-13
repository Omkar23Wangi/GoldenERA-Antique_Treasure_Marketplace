import mongoose, { Schema, Document } from 'mongoose';

export interface IWishlist extends Document {
  userId: string;
  productId: string;
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema: Schema = new Schema(
  {
    userId: { type: String, required: true },
    productId: { type: String, required: true },
  },
  {
    timestamps: true,
    collection: 'wishlists',
  }
);

// Prevent duplicate wishlist entries per user/product
WishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });

const Wishlist = (mongoose.models && (mongoose.models.Wishlist as mongoose.Model<IWishlist>))
  || mongoose.model<IWishlist>('Wishlist', WishlistSchema);

export default Wishlist;