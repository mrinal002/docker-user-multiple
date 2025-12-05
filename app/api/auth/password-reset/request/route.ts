import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { generateResetToken, generateResetExpiry } from "@/lib/password-reset";
import { isValidEmail, sanitizeInput } from "@/lib/validation";
import { sendEmail, getPasswordResetEmail } from "@/lib/email";
import { logError, logInfo, logWarning } from "@/lib/logger";


export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email } = body;

        // Validate input
        if (!email) {
            return NextResponse.json(
                { success: false, error: "Email is required" },
                { status: 400 }
            );
        }

        // Sanitize email
        const sanitizedEmail = sanitizeInput(email).toLowerCase();

        // Validate email format
        if (!isValidEmail(sanitizedEmail)) {
            return NextResponse.json(
                { success: false, error: "Invalid email address" },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find user (use select to include password_reset fields)
        const user = await User.findOne({ email: sanitizedEmail }).select(
            "+password_reset_token +password_reset_expires"
        );

        // Return different response if user doesn't exist
        if (!user) {
            logWarning("forgot-password", "Password reset requested for non-existent user", { email: sanitizedEmail });
            return NextResponse.json({
                success: true,
                userExists: false,
                message: "No account found with this email address. Please register a new account.",
            });
        }

        // Generate reset token
        const resetToken = generateResetToken();
        const resetExpiry = generateResetExpiry();

        // Save token to database using updateOne to avoid overwriting other fields
        await User.updateOne(
            { _id: user._id },
            {
                $set: {
                    password_reset_token: resetToken,
                    password_reset_expires: resetExpiry
                }
            }
        );

        // Create reset URL
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const resetUrl = `${appUrl}/reset-password/${resetToken}`;

        // Send email
        const emailContent = getPasswordResetEmail(user.name, resetUrl);
        await sendEmail({
            to: user.email,
            subject: "Password Reset Request",
            html: emailContent.html,
            text: emailContent.text,
        });

        logInfo("forgot-password", "Password reset link sent", { email: user.email, userId: user._id });

        return NextResponse.json({
            success: true,
            userExists: true,
            message: "Password reset link has been sent to your email address.",
        });

    } catch (error) {
        logError("password-reset-request", error, { endpoint: "/api/auth/password-reset/request" });
        return NextResponse.json(
            { success: false, error: "An error occurred processing your request" },
            { status: 500 }
        );
    }
}
