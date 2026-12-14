/** What an account form's Server Action returns (the apps' FormState fits it). */
export interface FormResult {
  success: boolean;
  error: string | null;
}

export type FormAction<S extends FormResult = FormResult> = (prev: S, formData: FormData) => Promise<S>;

export const initialFormResult: FormResult = { success: false, error: null };

export interface TwoFactorStatus {
  enabled: boolean;
  backup_codes_remaining: number;
}

export interface TotpSetupData {
  qr_data_url: string;
  secret: string;
}

export type BackupCodesResult = FormResult & { backup_codes?: string[] };

/** The four 2FA Server Actions of an app. */
export interface TwoFactorActions {
  setup: () => Promise<{ data?: TotpSetupData; error?: string }>;
  enable: FormAction<BackupCodesResult>;
  disable: FormAction;
  regenerate: FormAction<BackupCodesResult>;
}
