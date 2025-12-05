// Email service for password reset using Nodemailer
import nodemailer from "nodemailer";
import { logInfo, logError, logWarning } from "@/lib/logger";

interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

// Create reusable transporter
async function createTransporter() {
    // Check if Ethereal Email should be used for testing
    const useEthereal = process.env.USE_ETHEREAL === "true";

    if (useEthereal) {
        // Create a test account with Ethereal Email
        const testAccount = await nodemailer.createTestAccount();
        console.log("📧 Using Ethereal Email for testing");
        console.log(`Ethereal Account: ${testAccount.user}`);
        console.log(`Ethereal Password: ${testAccount.pass}`);

        return nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;
    const smtpSecure = process.env.SMTP_SECURE === "true";

    // If SMTP is not configured, return null (will fall back to console logging)
    if (!smtpHost || !smtpUser || !smtpPassword) {
        return null;
    }

    return nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure, // true for 465, false for other ports
        auth: {
            user: smtpUser,
            pass: smtpPassword,
        },
    });
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
    try {
        const transporter = await createTransporter();

        // If SMTP is not configured, log to console (development mode)
        if (!transporter) {
            logWarning("email", "SMTP not configured - using console mode", { to: options.to, subject: options.subject });
            console.log("=".repeat(80));
            console.log("📧 EMAIL NOTIFICATION (SMTP not configured - console mode)");
            console.log("=".repeat(80));
            console.log(`To: ${options.to}`);
            console.log(`Subject: ${options.subject}`);
            console.log("-".repeat(80));
            console.log(options.text || "No text version");
            console.log("-".repeat(80));
            console.log("HTML Version:");
            console.log(options.html);
            console.log("=".repeat(80));
            return true;
        }

        // Send email using SMTP
        const mailOptions = {
            from: process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@example.com",
            to: options.to,
            subject: options.subject,
            text: options.text || "",
            html: options.html,
        };

        const info = await transporter.sendMail(mailOptions);
        logInfo("email", "Email sent successfully", { to: options.to, subject: options.subject, messageId: info.messageId });
        console.log("✅ Email sent successfully!");
        console.log(`Message ID: ${info.messageId}`);

        // If using Ethereal, show preview URL
        if (process.env.USE_ETHEREAL === "true") {
            const previewUrl = nodemailer.getTestMessageUrl(info);
            if (previewUrl) {
                logInfo("email", "Ethereal preview URL generated", { previewUrl });
                console.log("=".repeat(80));
                console.log("🔗 Preview Email:");
                console.log(previewUrl);
                console.log("=".repeat(80));
            }
        }

        return true;
    } catch (error) {
        logError("email", error, { to: options.to, subject: options.subject });
        console.error("Error sending email:", error);
        return false;
    }
}

export function getPasswordResetEmail(name: string, resetUrl: string): { html: string; text: string } {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Password Reset Request</h1>
                </div>
                <div class="content">
                    <p>Hi ${name},</p>
                    <p>We received a request to reset your password. Click the button below to create a new password:</p>
                    <p style="text-align: center;">
                        <a href="${resetUrl}" class="button">Reset Password</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
                    <p>This link will expire in 1 hour.</p>
                    <p>If you didn't request a password reset, you can safely ignore this email.</p>
                    <p>Best regards,<br>The Hosting WHMCS Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    const text = `
Hi ${name},

We received a request to reset your password. Click the link below to create a new password:

${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, you can safely ignore this email.

Best regards,
The Hosting WHMCS Team
    `;

    return { html, text };
}
