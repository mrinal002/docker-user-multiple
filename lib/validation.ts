// Email validation
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Password validation
export interface PasswordValidation {
    isValid: boolean;
    errors: string[];
    strength: "weak" | "medium" | "strong";
}

export function validatePassword(password: string): PasswordValidation {
    const errors: string[] = [];
    let strength: "weak" | "medium" | "strong" = "weak";

    if (password.length < 8) {
        errors.push("Password must be at least 8 characters long");
    }

    if (!/[a-z]/.test(password)) {
        errors.push("Password must contain at least one lowercase letter");
    }

    if (!/[A-Z]/.test(password)) {
        errors.push("Password must contain at least one uppercase letter");
    }

    if (!/[0-9]/.test(password)) {
        errors.push("Password must contain at least one number");
    }

    // Determine strength
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;

    const criteriaCount = [hasLower, hasUpper, hasNumber, hasSpecial, isLongEnough].filter(Boolean).length;

    if (criteriaCount >= 4) {
        strength = "strong";
    } else if (criteriaCount >= 3) {
        strength = "medium";
    }

    return {
        isValid: errors.length === 0,
        errors,
        strength,
    };
}

// Name validation
export function isValidName(name: string): boolean {
    return name.trim().length >= 2 && name.trim().length <= 50;
}

// Sanitize input
export function sanitizeInput(input: string): string {
    return input.trim().replace(/[<>]/g, "");
}
