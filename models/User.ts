import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password_hash: {
            type: String,
        },
        role: {
            type: String,
            enum: ["client", "sub_client", "owner"],
            default: "client",
        },
        email_verified: {
            type: Boolean,
            default: false,
        },
        google_id: {
            type: String,
            unique: true,
            sparse: true,
        },
        password_reset_token: {
            type: String,
            select: false,
        },
        password_reset_expires: {
            type: Date,
            select: false,
        },
        last_login: {
            type: Date,
        },
        current_challenge: {
            type: String,
            select: false,
        },
        webauthn_credentials: [
            {
                id: String,
                publicKey: String,
                counter: Number,
                transports: [String],
                deviceName: String,
            },
        ],
    },
    {
        _id: false,
        timestamps: true, // Adds createdAt and updatedAt
    }
);

// Check if model exists before compiling to prevent OverwriteModelError
export const User = mongoose.models.User || mongoose.model("User", userSchema);