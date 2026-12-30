import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ConfirmationView } from "@/components/forms/confirmation-view";

export const metadata = {
  title: "Confirmación de registro",
};

export default function ConfirmacionPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC]">
      <SiteHeader showCta={false} compact />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <ConfirmationView />
      </main>
      <SiteFooter />
    </div>
  );
}
