import type { Metadata } from "next";
import { InquiryPage } from "@/features/inquiry/ui/InquiryPage";

export const metadata: Metadata = {
  title: "Inquiry",
  description: "Submit an inquiry form with webhook forwarding support.",
};

export default function InquiryRoute() {
  return <InquiryPage />;
}

