// Drizzle ORM Schema for Neon Postgres
import {
  pgTable,
  text,
  integer,
  decimal,
  boolean,
  timestamp,
  serial,
  jsonb,
  varchar,
  pgEnum,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ─── Enums ────────────────────────────────────────────────────────────────────
export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
]);

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id:        serial('id').primaryKey(),
  name:      varchar('name', { length: 255 }).notNull(),
  email:     varchar('email', { length: 255 }).notNull().unique(),
  phone:     varchar('phone', { length: 50 }).notNull(),
  address:   text('address').notNull(),
  password:  text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── Products ─────────────────────────────────────────────────────────────────
export const products = pgTable('products', {
  id:            serial('id').primaryKey(),
  productId:     varchar('product_id', { length: 255 }).notNull().unique(), // original string-based id
  name:          varchar('name', { length: 255 }).notNull(),
  description:   text('description').notNull(),
  image:         text('image').notNull(),
  price:         decimal('price', { precision: 12, scale: 2 }).notNull(),
  discount:      decimal('discount', { precision: 5, scale: 2 }),
  history:       text('history').notNull(),
  ownedBy:       varchar('owned_by', { length: 255 }).notNull(),
  whenCreated:   varchar('when_created', { length: 255 }).notNull(),
  era:           varchar('era', { length: 255 }).notNull(),
  category:      varchar('category', { length: 255 }).notNull(),
  material:      varchar('material', { length: 255 }).notNull(),
  dimensions:    varchar('dimensions', { length: 255 }).notNull(),
  condition:     varchar('condition', { length: 255 }).notNull(),
  authenticity:  varchar('authenticity', { length: 255 }).notNull(),
  createdAt:     timestamp('created_at').defaultNow().notNull(),
  updatedAt:     timestamp('updated_at').defaultNow().notNull(),
});

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orders = pgTable('orders', {
  id:               serial('id').primaryKey(),
  userId:           varchar('user_id', { length: 255 }).notNull(),
  // items stored as JSONB array: [{ productId, name, image, price, quantity }]
  items:            jsonb('items').notNull().default([]),
  totalAmount:      decimal('total_amount', { precision: 12, scale: 2 }).notNull(),
  status:           orderStatusEnum('status').notNull().default('pending'),
  // statusHistory stored as JSONB array: [{ status, timestamp }]
  statusHistory:    jsonb('status_history').notNull().default([]),
  shippingAddress:  text('shipping_address').notNull(),
  paymentMethod:    varchar('payment_method', { length: 100 }).notNull(),
  trackingNumber:   varchar('tracking_number', { length: 255 }),
  estimatedDelivery: varchar('estimated_delivery', { length: 255 }),
  cancelled:        boolean('cancelled').notNull().default(false),
  isNewUpdate:      boolean('is_new_update').notNull().default(false),
  createdAt:        timestamp('created_at').defaultNow().notNull(),
  updatedAt:        timestamp('updated_at').defaultNow().notNull(),
});

// ─── Wishlists ────────────────────────────────────────────────────────────────
export const wishlists = pgTable(
  'wishlists',
  {
    id:        serial('id').primaryKey(),
    userId:    varchar('user_id', { length: 255 }).notNull(),
    productId: varchar('product_id', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    userProductIdx: uniqueIndex('wishlists_user_product_idx').on(table.userId, table.productId),
  })
);

// ─── Predictions ──────────────────────────────────────────────────────────────
export const predictions = pgTable('predictions', {
  id:          serial('id').primaryKey(),
  title:       varchar('title', { length: 255 }).notNull(),
  growthRate:  varchar('growth_rate', { length: 100 }),
  summary:     text('summary').notNull(),
  analysis:    jsonb('analysis').notNull().default({}),
  metricsData: jsonb('metrics_data').notNull().default({}),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
});

