import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrentUser } from "@/hooks/use-current-user";
import { canViewAdminArea } from "@/lib/access-control";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({ meta: [
    { title: "Workspace settings — PayFlow Gateway" },
    { name: "description", content: "Review your business profile and connected payment services." },
    { property: "og:title", content: "Workspace settings — PayFlow Gateway" },
    { property: "og:description", content: "Manage business profile details and payment service settings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { role, loading } = useCurrentUser();

  if (loading) return <div className="py-12 text-sm text-muted-foreground">Checking access…</div>;
  if (!canViewAdminArea(role)) {
    return <div className="border-y border-border py-12 text-center text-sm text-muted-foreground">This area is available to administrators only.</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Settings</p>
        <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">Workspace settings</h1>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-lg font-bold">Company</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="cname">Company name</Label>
            <Input id="cname" defaultValue="Northwind Traders" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="cemail">Billing email</Label>
            <Input id="cemail" defaultValue="billing@northwind.co" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="ccountry">Country</Label>
            <Input id="ccountry" defaultValue="Nigeria" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="ccurrency">Default currency</Label>
            <Input id="ccurrency" defaultValue="USD" className="mt-1.5" />
          </div>
        </div>
        <div className="mt-4">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Save changes</Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-lg font-bold">Integrations</h2>
        <p className="mt-1 text-sm text-muted-foreground">Connect your existing payment processors.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {["Stripe", "PayPal", "Flutterwave", "Paystack", "Wise", "Binance Pay", "Coinbase Commerce", "Webhooks API"].map((i) => (
            <div key={i} className="flex items-center justify-between rounded-xl border border-border p-3">
              <span className="text-sm font-medium">{i}</span>
              <Button variant="outline" size="sm">Connect</Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
