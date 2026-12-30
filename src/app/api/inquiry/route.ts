import { NextResponse } from "next/server";
import {
  inquirySchema,
  type InquirySubmitResponse,
  type InquiryWebhookPayload,
} from "@/features/inquiry/model/inquiry.schema";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = inquirySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed. Please check all required fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const id = `inq_${crypto.randomUUID().slice(0, 8)}`;
  const submittedAt = new Date().toISOString();

  const payload: InquiryWebhookPayload = {
    full_name: parsed.data.full_name,
    email: parsed.data.email,
    mobile: parsed.data.mobile,
    type: parsed.data.type,
    subject: parsed.data.subject,
    description: parsed.data.description,
  };

  const webhookUrl = process.env.INQUIRY_WEBHOOK_URL?.trim() || null;
  let webhookForwarded = false;
  let webhookStatus: number | null = null;
  let webhookResponseText: string | null = null;
  let webhookError: string | null = null;

  if (webhookUrl) {
    try {
      const webhookResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });

      webhookStatus = webhookResponse.status;
      webhookForwarded = webhookResponse.ok;
      webhookResponseText = await webhookResponse.text().catch(() => null);

      if (!webhookResponse.ok) {
        webhookError = `Endpoint responded with status ${webhookResponse.status}`;
      }
    } catch (error) {
      if (error instanceof Error) {
        const cause = error.cause as
          | { code?: string; message?: string }
          | undefined;
        const causeDetail = [cause?.code, cause?.message]
          .filter(Boolean)
          .join(": ");
        webhookError = causeDetail
          ? `${error.message} (${causeDetail})`
          : error.message;
      } else {
        webhookError = "Failed to reach webhook URL.";
      }
    }
  }

  const responseBody: InquirySubmitResponse = {
    ok: true,
    id,
    submittedAt,
    webhookUrl,
    webhookConfigured: Boolean(webhookUrl),
    webhookForwarded,
    webhookStatus,
    webhookResponse: webhookResponseText,
    webhookError,
    payload,
  };

  return NextResponse.json(responseBody, { status: 200 });
}
