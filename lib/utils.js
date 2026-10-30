/**
 * Format a date string to a human-readable format
 * @param date The date to format
 * @returns Formatted date string
 */
export function formatDate(date) {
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
export function formatCurrency(amount) {
  const numericAmount = Number(amount) || 0;
  // Format as Indian Rupees with proper thousand separators
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Generate a random OTP
 * @param length Length of the OTP (default: 6)
 * @returns Generated OTP as a string
 */
export function generateOTP(length = 6) {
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
export function calculateCartTotal(items) {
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
export function calculateTax(amount, taxRate = 0.18) {
  return amount * taxRate;
}

/**
 * Calculate shipping cost
 * @param amount The order amount
 * @param shippingRate The shipping rate (default: 500 INR)
 * @returns Shipping cost
 */
export function calculateShipping(amount, shippingRate = 500) {
  return amount > 0 ? shippingRate : 0;
}
