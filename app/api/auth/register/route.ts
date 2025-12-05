import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword, generateToken, setSessionCookie } from "@/lib/auth";
import { isValidEmail, isValidName, validatePassword, sanitizeInput } from "@/lib/validation";
import { randomUUID } from "crypto";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, password, role } = body;

        // Validate inputs
        if (!name || !email || !password) {
            return NextResponse.json(
                { success: false, error: "All fields are required" },
                { status: 400 }
            );
        }

        // Sanitize inputs
        const sanitizedName = sanitizeInput(name);
        const sanitizedEmail = sanitizeInput(email).toLowerCase();

        // Validate email
        if (!isValidEmail(sanitizedEmail)) {
            return NextResponse.json(
                { success: false, error: "Invalid email address" },
                { status: 400 }
            );
        }

        // Validate name
        if (!isValidName(sanitizedName)) {
            return NextResponse.json(
                { success: false, error: "Name must be between 2 and 50 characters" },
                { status: 400 }
            );
        }

        // Validate password
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            return NextResponse.json(
                { success: false, error: passwordValidation.errors[0] },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Check if user already exists
        const existingUser = await User.findOne({ email: sanitizedEmail });
        if (existingUser) {
            logWarning("register", "Registration failed - email already exists", { email: sanitizedEmail });
            return NextResponse.json(
                { success: false, error: "Email already registered" },
                { status: 409 }
            );
        }

        // Hash password
        const password_hash = await hashPassword(password);

        // Create user
        const userId = randomUUID();
        const newUser = await User.create({
            _id: userId,
            name: sanitizedName,
            email: sanitizedEmail,
            password_hash,
            role: role && ["client", "sub_client", "owner"].includes(role) ? role : "client",
            email_verified: false,
            last_login: new Date(),
        });

        // Generate session token
        const token = await generateToken({
            userId: newUser._id,
            email: newUser.email,
            role: newUser.role as "client" | "sub_client" | "owner",
        });


        // Set session cookie
        await setSessionCookie(token);

        // Return user data (without password)
        const userData = {
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            email_verified: newUser.email_verified,
            createdAt: newUser.createdAt,
        };

        logInfo("register", "New user registered successfully", { email: newUser.email, userId: newUser._id, role: newUser.role, name: newUser.name });

        return NextResponse.json({
            success: true,
            message: "Registration successful",
            user: userData,
        });

    } catch (error) {
        logError("register", error, { endpoint: "/api/auth/register" });
        return NextResponse.json(
            { success: false, error: "An error occurred during registration" },
            { status: 500 }
        );
    }
}
