import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { generateResetToken, generateResetExpiry } from "@/lib/password-reset";
import { isValidEmail, sanitizeInput } from "@/lib/validation";
import { sendEmail, getPasswordResetEmail } from "@/lib/email";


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

        // Always return success even if user doesn't exist (security best practice)
        if (!user) {
            return NextResponse.json({
                success: true,
                message: "If an account exists with this email, you will receive a password reset link",
            });
        }

        // Generate reset token
        const resetToken = generateResetToken();
        const resetExpiry = generateResetExpiry();

        // Save token to database
        user.password_reset_token = resetToken;
        user.password_reset_expires = resetExpiry;
        await user.save();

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

        return NextResponse.json({
            success: true,
            message: "If an account exists with this email, you will receive a password reset link",
        });

    } catch (error) {
        console.error("Password reset request error:", error);
        return NextResponse.json(
            { success: false, error: "An error occurred processing your request" },
            { status: 500 }
        );
    }
}
