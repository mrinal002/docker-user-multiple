import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/auth";
import { validatePassword } from "@/lib/validation";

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
            return NextResponse.json(
                { success: false, error: "Invalid or expired reset token" },
                { status: 400 }
            );
        }

        // Hash new password
        const password_hash = await hashPassword(newPassword);

        // Update user password and clear reset token
        user.password_hash = password_hash;
        user.password_reset_token = undefined;
        user.password_reset_expires = undefined;
        await user.save();

        return NextResponse.json({
            success: true,
            message: "Password reset successful. You can now login with your new password.",
        });

    } catch (error) {
        console.error("Password reset confirm error:", error);
        return NextResponse.json(
            { success: false, error: "An error occurred resetting your password" },
            { status: 500 }
        );
    }
}
