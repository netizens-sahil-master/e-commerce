"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle, Send, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  INQUIRY_TYPES,
  inquirySchema,
  type InquiryFormValues,
  type InquirySubmitResponse,
} from "@/features/inquiry/model/inquiry.schema";
import { ROUTES } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import {
  AppLink,
  Button,
  Container,
  Input,
  Section,
  Select,
} from "@/shared/ui";

const DEMO_PAYLOADS: ReadonlyArray<{
  label: string;
  values: InquiryFormValues;
}> = [
  {
    label: "Product Inquiry",
    values: {
      full_name: "Shilpa Patel",
      email: "shilpaatnetizens@gmail.com",
      mobile: "9898989898",
      type: "Customer",
      subject: "Product Inquiry",
      description: "Test Inquiry",
    },
  },
  {
    label: "Wholesale Order",
    values: {
      full_name: "Aarav Mehta",
      email: "aarav.mehta@example.com",
      mobile: "9825012345",
      type: "Wholesale",
      subject: "Bulk Clothing Order",
      description:
        "Interested in bulk pricing and MOQ details for seasonal apparel.",
    },
  },
  {
    label: "Partner Inquiry",
    values: {
      full_name: "Priya Shah",
      email: "priya.shah@example.com",
      mobile: "9909011223",
      type: "Partner",
      subject: "Retail Collaboration",
      description:
        "Looking to explore a retail partnership opportunity for our boutique.",
    },
  },
];

/**
 * Editorial inquiry form that posts the exact lead webhook JSON payload
 * to `/api/inquiry`, which forwards it to `INQUIRY_WEBHOOK_URL`.
 */
export function InquiryPage() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<InquirySubmitResponse | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      full_name: "",
      email: "",
      mobile: "",
      type: "Customer",
      subject: "Product Inquiry",
      description: "",
    },
  });

  const onSubmit = async (values: InquiryFormValues) => {
    setSubmitError(null);

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | InquirySubmitResponse
        | { error?: string }
        | null;

      if (!response.ok || !data || !("payload" in data)) {
        const message =
          data && "error" in data && data.error
            ? data.error
            : "Something went wrong while submitting your inquiry.";
        setSubmitError(message);
        return;
      }

      setResult(data);
      reset();
    } catch {
      setSubmitError("Network error. Please try again.");
    }
  };

  return (
    <main className="flex-1">
      <Section className="pt-8 sm:pt-12">
        <Container>
          {result ? (
            <div className="mx-auto max-w-2xl rounded-lg border border-border bg-surface-elevated p-6 sm:p-10">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-success"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
                    Inquiry Submitted
                  </p>
                  <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-fg">
                    Thank you for reaching out
                  </h1>
                  <p className="mt-2 text-sm text-fg-muted">
                    Reference ID:{" "}
                    <span className="font-mono text-fg">{result.id}</span>
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-md border border-border bg-surface p-4 text-sm">
                <p className="font-medium text-fg">Webhook Status</p>
                {result.webhookConfigured ? (
                  result.webhookForwarded ? (
                    <p className="mt-1 text-success">
                      Delivered to webhook (HTTP {result.webhookStatus ?? "OK"}
                      ).
                    </p>
                  ) : (
                    <p className="mt-1 text-danger">
                      Webhook forwarding failed
                      {result.webhookStatus
                        ? ` (HTTP ${result.webhookStatus})`
                        : ""}
                      {result.webhookError ? `: ${result.webhookError}` : "."}
                    </p>
                  )
                ) : (
                  <p className="mt-1 text-fg-muted">
                    No <code className="font-mono text-xs">INQUIRY_WEBHOOK_URL</code>{" "}
                    is configured yet. Set it in{" "}
                    <code className="font-mono text-xs">.env.local</code> and
                    restart the dev server.
                  </p>
                )}
                {result.webhookResponse ? (
                  <pre className="mt-3 max-h-40 overflow-x-auto rounded-sm border border-border bg-surface-elevated p-3 font-mono text-xs text-fg">
                    {result.webhookResponse}
                  </pre>
                ) : null}
              </div>

              <div className="mt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-fg-muted">
                  Full API Response
                </p>
                <pre className="max-h-96 overflow-x-auto overflow-y-auto rounded-md border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  onClick={() => {
                    setResult(null);
                    setSubmitError(null);
                  }}
                >
                  Send Another Inquiry
                </Button>
                <AppLink href={ROUTES.home}>
                  <Button variant="outline">Back to Store</Button>
                </AppLink>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-5xl">
              <div className="mb-10">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
                  Contact &amp; Support
                </p>
                <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  Inquiry
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted">
                  Submit your details below. The form sends the exact lead
                  webhook JSON payload to the configured endpoint.
                </p>
              </div>

              <div className="grid gap-10 lg:grid-cols-12">
                <form
                  noValidate
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-6 rounded-lg border border-border bg-surface-elevated p-6 sm:p-8 lg:col-span-8"
                >
                  {submitError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-sm border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  ) : null}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-full_name"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Full Name *
                      </label>
                      <Input
                        id="inquiry-full_name"
                        type="text"
                        autoComplete="name"
                        placeholder="Shilpa Patel"
                        hasError={Boolean(errors.full_name)}
                        {...register("full_name")}
                      />
                      {errors.full_name ? (
                        <p className="mt-1.5 text-xs text-danger">
                          {errors.full_name.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Email *
                      </label>
                      <Input
                        id="inquiry-email"
                        type="email"
                        autoComplete="email"
                        placeholder="shilpaatnetizens@gmail.com"
                        hasError={Boolean(errors.email)}
                        {...register("email")}
                      />
                      {errors.email ? (
                        <p className="mt-1.5 text-xs text-danger">
                          {errors.email.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-mobile"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Mobile *
                      </label>
                      <Input
                        id="inquiry-mobile"
                        type="tel"
                        autoComplete="tel"
                        placeholder="9898989898"
                        hasError={Boolean(errors.mobile)}
                        {...register("mobile")}
                      />
                      {errors.mobile ? (
                        <p className="mt-1.5 text-xs text-danger">
                          {errors.mobile.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-type"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                      >
                        Type *
                      </label>
                      <Select
                        id="inquiry-type"
                        hasError={Boolean(errors.type)}
                        {...register("type")}
                      >
                        {INQUIRY_TYPES.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </Select>
                      {errors.type ? (
                        <p className="mt-1.5 text-xs text-danger">
                          {errors.type.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-subject"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                    >
                      Subject *
                    </label>
                    <Input
                      id="inquiry-subject"
                      type="text"
                      placeholder="Product Inquiry"
                      hasError={Boolean(errors.subject)}
                      {...register("subject")}
                    />
                    {errors.subject ? (
                      <p className="mt-1.5 text-xs text-danger">
                        {errors.subject.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-description"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fg-muted"
                    >
                      Description *
                    </label>
                    <textarea
                      id="inquiry-description"
                      rows={5}
                      placeholder="Test Inquiry"
                      aria-invalid={Boolean(errors.description) || undefined}
                      className={cn(
                        "w-full rounded-sm border bg-surface-elevated px-3.5 py-3 text-sm text-fg placeholder:text-fg-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
                        errors.description
                          ? "border-danger"
                          : "border-border-strong",
                      )}
                      {...register("description")}
                    />
                    {errors.description ? (
                      <p className="mt-1.5 text-xs text-danger">
                        {errors.description.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {isSubmitting ? "Sending..." : "Submit Inquiry"}
                    </Button>
                  </div>
                </form>

                <aside className="space-y-4 lg:col-span-4">
                  <div className="rounded-lg border border-border bg-surface p-6">
                    <div className="flex items-center gap-2">
                      <Sparkles
                        className="h-4 w-4 text-fg-muted"
                        aria-hidden="true"
                      />
                      <h2 className="font-serif text-xl font-medium text-fg">
                        Quick Fill Demo
                      </h2>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                      Click a sample payload to auto-fill the form for quick
                      webhook testing.
                    </p>
                    <div className="mt-4 space-y-2.5">
                      {DEMO_PAYLOADS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setSubmitError(null);
                            reset(preset.values);
                          }}
                          className="w-full cursor-pointer rounded-md border border-border bg-surface-elevated p-3 text-left transition-colors hover:border-border-strong hover:bg-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <p className="text-xs font-medium uppercase tracking-wider text-fg">
                            {preset.label}
                          </p>
                          <p className="mt-1 truncate text-xs text-fg-muted">
                            {preset.values.full_name} · {preset.values.type}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-surface p-6">
                    <h2 className="font-serif text-xl font-medium text-fg">
                      Webhook Payload
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                      Submits a{" "}
                      <code className="font-mono text-xs text-fg">POST</code>{" "}
                      JSON request via{" "}
                      <code className="font-mono text-xs text-fg">
                        /api/inquiry
                      </code>{" "}
                      to{" "}
                      <code className="font-mono text-xs text-fg">
                        INQUIRY_WEBHOOK_URL
                      </code>{" "}
                      with these exact fields:
                    </p>
                    <pre className="mt-4 overflow-x-auto rounded-sm border border-border bg-surface-elevated p-3 font-mono text-[11px] leading-relaxed text-fg">
{`{
  "full_name": "...",
  "email": "...",
  "mobile": "...",
  "type": "Customer",
  "subject": "Product Inquiry",
  "description": "..."
}`}
                    </pre>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </Container>
      </Section>
    </main>
  );
}
