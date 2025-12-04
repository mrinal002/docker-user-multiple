// Email service for password reset
// Using console logging for development - replace with real email service in production

interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
    try {
        // For development: log to console
        console.log("=".repeat(80));
        console.log("📧 EMAIL NOTIFICATION");
        console.log("=".repeat(80));
        console.log(`To: ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log("-".repeat(80));
        console.log(options.text || "No text version");
        console.log("-".repeat(80));
        console.log("HTML Version:");
        console.log(options.html);
        console.log("=".repeat(80));

        // TODO: Replace with actual email service (Nodemailer, Resend, etc.)
        // Example with Nodemailer:
        // const transporter = nodemailer.createTransport({ ... });
        // await transporter.sendMail(options);

        return true;
    } catch (error) {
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
