import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { comparePassword, generateToken, setSessionCookie } from "@/lib/auth";
import { isValidEmail, sanitizeInput } from "@/lib/validation";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Validate inputs
        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: "Email and password are required" },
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

        // Find user by email
        const user = await User.findOne({ email: sanitizedEmail });
        if (!user) {
            logWarning("login", "Login failed - user not found", { email: sanitizedEmail });
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Check if user has a password (might be OAuth only user)
        if (!user.password_hash) {
            logWarning("login", "Login failed - OAuth only user tried password login", { email: sanitizedEmail, userId: user._id });
            return NextResponse.json(
                { success: false, error: "Please login with your social account" },
                { status: 401 }
            );
        }

        // Compare password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            logWarning("login", "Login failed - invalid password", { email: sanitizedEmail, userId: user._id });
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Update last login
        user.last_login = new Date();
        await user.save();

        // Generate session token
        const token = await generateToken({
            userId: user._id,
            email: user.email,
            role: user.role as "client" | "sub_client" | "owner",
        });


        // Set session cookie
        await setSessionCookie(token);

        // Return user data (without password)
        const userData = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            email_verified: user.email_verified,
            last_login: user.last_login,
        };

        logInfo("login", "User logged in successfully", { email: user.email, userId: user._id, role: user.role });

        return NextResponse.json({
            success: true,
            message: "Login successful",
            user: userData,
        });

    } catch (error) {
        logError("login", error, { endpoint: "/api/auth/login" });
        return NextResponse.json(
            { success: false, error: "An error occurred during login" },
            { status: 500 }
        );
    }
}
