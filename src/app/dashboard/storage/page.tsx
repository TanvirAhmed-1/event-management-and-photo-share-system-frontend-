import { redirect } from "next/navigation";

/**
 * Standalone free storage page removed per Eventora monetization policy.
 * AI Photo Cloud unlocks automatically with booked events & paid services.
 */
export default function RemovedStorageRedirect() {
  redirect("/dashboard/events");
}
