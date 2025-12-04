// Password reset utilities - uses Node.js crypto (only for API routes, not Edge Runtime)
import crypto from "crypto";

// Generate reset token
export function generateResetToken(): string {
    return crypto.randomBytes(32).toString("hex");
}

// Generate reset token expiry (1 hour from now)
export function generateResetExpiry(): Date {
    return new Date(Date.now() + 3600000); // 1 hour
}
