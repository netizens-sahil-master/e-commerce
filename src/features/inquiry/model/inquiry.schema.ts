import { z } from "zod";

export const INQUIRY_TYPES = [
  "Customer",
  "Wholesale",
  "Partner",
  "Vendor",
  "Other",
] as const;

export const inquirySchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required."),
  email: z.string().trim().email("Please enter a valid email address."),
  mobile: z
    .string()
    .trim()
    .min(7, "Please enter a valid mobile number."),
  type: z.string().trim().min(1, "Type is required."),
  subject: z.string().trim().min(2, "Subject is required."),
  description: z
    .string()
    .trim()
    .min(4, "Please enter a short description.")
    .max(2000, "Description must be 2,000 characters or fewer."),
});

export type InquiryFormValues = z.infer<typeof inquirySchema>;

export interface InquiryWebhookPayload {
  full_name: string;
  email: string;
  mobile: string;
  type: string;
  subject: string;
  description: string;
}

export interface InquirySubmitResponse {
  ok: boolean;
  id: string;
  submittedAt: string;
  webhookUrl: string | null;
  webhookConfigured: boolean;
  webhookForwarded: boolean;
  webhookStatus: number | null;
  webhookResponse: string | null;
  webhookError: string | null;
  payload: InquiryWebhookPayload;
}
