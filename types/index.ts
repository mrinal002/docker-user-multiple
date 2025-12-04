export interface User {
    _id: string;
    name: string;
    email: string;
    password_hash?: string;
    role: "client" | "sub_client" | "owner";
    email_verified: boolean;
    google_id?: string;
    last_login?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthResponse {
    success: boolean;
    message?: string;
    user?: Omit<User, "password_hash">;
    error?: string;
}

export interface SessionUser {
    userId: string;
    email: string;
    name: string;
    role: "client" | "sub_client" | "owner";
}

export interface DashboardStats {
    activeServices: number;
    pendingInvoices: number;
    supportTickets: number;
    totalSpent?: number;
}

export interface PasswordResetRequest {
    email: string;
}

export interface PasswordResetConfirm {
    token: string;
    newPassword: string;
}
