import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PaymentResult, type ResultKind } from "@/components/payment/payment-result";

const TITLES: Record<ResultKind, string> = {
  success: "Payment successful",
  fail: "Payment failed",
  cancel: "Payment cancelled",
};

type Props = {
  params: Promise<{ result: string }>;
  searchParams: Promise<{ tran_id?: string }>;
};

const isKind = (v: string): v is ResultKind => v in TITLES;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { result } = await params;
  return { title: isKind(result) ? TITLES[result] : "Payment" };
}

export default async function PaymentResultPage({ params, searchParams }: Props) {
  const [{ result }, { tran_id }] = await Promise.all([params, searchParams]);
  if (!isKind(result)) notFound();
  const tranId = tran_id && /^[A-Z0-9]{8,40}$/i.test(tran_id) ? tran_id : null;
  return <PaymentResult kind={result} tranId={tranId} />;
}
