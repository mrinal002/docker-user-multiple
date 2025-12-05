import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";
import { validatePassword } from "@/lib/validation";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { token, newPassword } = body;

        // Validate inputs
        if (!token || !newPassword) {
            return NextResponse.json(
                { success: false, error: "Token and new password are required" },
                { status: 400 }
            );
        }

        // Validate new password
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.isValid) {
            return NextResponse.json(
                { success: false, error: passwordValidation.errors[0] },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find user with valid reset token
        const user = await User.findOne({
            password_reset_token: token,
            password_reset_expires: { $gt: new Date() }, // Token not expired
        }).select("+password_reset_token +password_reset_expires");

        if (!user) {
            logWarning("password-reset", "Password reset failed - invalid or expired token");
            return NextResponse.json(
                { success: false, error: "Invalid or expired reset token" },
                { status: 400 }
            );
        }

        // Hash new password
        const password_hash = await hashPassword(newPassword);

        // Update user password and clear reset token using updateOne
        await User.updateOne(
            { _id: user._id },
            {
                $set: { password_hash: password_hash },
                $unset: {
                    password_reset_token: 1,
                    password_reset_expires: 1
                }
            }
        );

        logInfo("password-reset", "Password reset completed successfully", { email: user.email, userId: user._id });

        return NextResponse.json({
            success: true,
            message: "Password reset successful. You can now login with your new password.",
        });

    } catch (error) {
        logError("password-reset-confirm", error, { endpoint: "/api/auth/password-reset/confirm" });
        return NextResponse.json(
            { success: false, error: "An error occurred resetting your password" },
            { status: 500 }
        );
    }
}
