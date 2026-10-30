/**
 * Shared in-memory OTP store for the forgot-password flow.
 * Next.js keeps module instances alive across route handlers in the same process,
 * so this singleton works correctly in both dev and production (single-process).
 *
 * NOTE: For multi-instance production deployments, replace this with Redis or
 * a MongoDB collection with a TTL index.
 */

const otpStore = new Map();

/**
 * Store an OTP for a specific email
 */
export function storeOtp(email, otp) {
  const expiresAt = Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES || '10')) * 60 * 1000;
  otpStore.set(email.toLowerCase().trim(), { otp, expiresAt });
}

/**
 * Get the OTP record for an email
 */
export function getOtpRecord(email) {
  return otpStore.get(email.toLowerCase().trim());
}

/**
 * Check if an OTP record is expired
 */
export function isOtpExpired(record) {
  return Date.now() > record.expiresAt;
}

/**
 * Remove an OTP for an email
 */
export function removeOtp(email) {
  otpStore.delete(email.toLowerCase().trim());
}

export { otpStore };
