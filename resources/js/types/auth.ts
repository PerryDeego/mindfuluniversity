export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type StudentActionItems = {
    holds: number;
    bills: number;
    documents: number;
    messages: number;
    total: number;
};

export type Auth = {
    user: User;
    permissions: string[];
    role_name: string | null;
    is_student: boolean;
    is_teacher: boolean;
    student_action_items: StudentActionItems;
};


export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
