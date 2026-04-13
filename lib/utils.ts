/**
 * Format a date string to a human-readable format
 * @param date The date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format currency to Indian Rupees
 * @param amount The amount to format
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number): string {
  // Format as Indian Rupees with proper thousand separators
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Generate a random OTP
 * @param length Length of the OTP (default: 6)
 * @returns Generated OTP as a string
 */
export function generateOTP(length: number = 6): string {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10);
  }
  return otp;
}

/**
 * Calculate the total price of items in the cart
 * @param items Array of cart items
 * @returns Total price
 */
export function calculateCartTotal(items: any[]): number {
  return items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
}

/**
 * Calculate tax amount
 * @param amount The amount to calculate tax on
 * @param taxRate The tax rate (default: 0.18 for 18% GST in India)
 * @returns Tax amount
 */
export function calculateTax(amount: number, taxRate: number = 0.18): number {
  return amount * taxRate;
}

/**
 * Calculate shipping cost
 * @param amount The order amount
 * @param shippingRate The shipping rate (default: 500 INR)
 * @returns Shipping cost
 */
export function calculateShipping(amount: number, shippingRate: number = 500): number {
  return amount > 0 ? shippingRate : 0;
}