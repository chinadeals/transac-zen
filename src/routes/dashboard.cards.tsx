import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CreditCard, LoaderCircle, Plus } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatLoyaltyCardDate, getTodayLocalDate, loyaltyCardClasses, type LoyaltyCardClass } from "@/lib/loyalty-cards";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/dashboard/cards")({
  head: () => ({ meta: [
    { title: "Loyalty cards — PayFlow Gateway" },
    { name: "description", content: "Create and manage PayFlow Loyalty cards for your business." },
    { property: "og:title", content: "Loyalty cards — PayFlow Gateway" },
    { property: "og:description", content: "Manage card numbers, membership classes, and issue dates." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LoyaltyCardsPage,
});

type LoyaltyCard = Database["public"]["Tables"]["loyalty_cards"]["Row"];

function LoyaltyCardsPage() {
  const { user, loading: authLoading } = useCurrentUser();
  const [cards, setCards] = useState<LoyaltyCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardClass, setCardClass] = useState<LoyaltyCardClass>("Classic");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from("loyalty_cards")
      .select("*")
      .order("issued_on", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) {
      setLoadError(true);
      setCards([]);
    } else {
      setCards(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setCards([]);
      setLoading(false);
      return;
    }
    void refresh();
  }, [authLoading, user, refresh]);

  const createCard = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const normalizedNumber = cardNumber.trim().toUpperCase();
    if (!normalizedNumber) return;

    setSaving(true);
    const { error } = await supabase.from("loyalty_cards").insert({
      user_id: user.id,
      card_number: normalizedNumber,
      card_class: cardClass,
      issued_on: getTodayLocalDate(),
    });
    setSaving(false);

    if (error) {
      toast.error(error.code === "23505" ? "That card number is already in your account." : "The loyalty card could not be saved.");
      return;
    }

    toast.success("PayFlow Loyalty card added");
    setCardNumber("");
    setCardClass("Classic");
    setDialogOpen(false);
    void refresh();
  };

  if (authLoading || loading) {
    return <div className="flex items-center gap-3 py-16 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading loyalty cards…</div>;
  }

  if (!user) {
    return (
      <div className="border-y border-border py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Sign in to view your cards</h1>
        <Button asChild className="mt-5"><Link to="/login">Sign in</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">Workspace / Cards</p>
          <h1 className="mt-2 font-display text-3xl font-semibold md:text-4xl">PayFlow Loyalty</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Manage your loyalty card numbers, membership classes, and issue dates.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add card</Button>
      </header>

      {loadError ? (
        <div className="border-y border-border py-12 text-center">
          <p className="text-sm text-muted-foreground">Loyalty cards could not be loaded.</p>
          <Button className="mt-4" variant="outline" onClick={() => void refresh()}>Try again</Button>
        </div>
      ) : cards.length === 0 ? (
        <div className="border-y border-dashed border-border px-6 py-16 text-center">
          <CreditCard className="mx-auto h-8 w-8 text-muted-foreground" />
          <h2 className="mt-4 font-display text-xl font-semibold">No loyalty cards yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add a card number and choose its membership class to get started.</p>
          <Button className="mt-5" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add a loyalty card</Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article key={card.id} className="overflow-hidden border border-border bg-card">
              <div className="flex min-h-48 flex-col justify-between bg-primary p-5 text-primary-foreground">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-sm bg-primary-foreground/10"><CreditCard className="size-4" /></span>
                    <span className="font-display text-sm font-semibold">PayFlow Loyalty</span>
                  </div>
                  <span className="border border-primary-foreground/30 px-2 py-1 text-xs">{card.card_class}</span>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-primary-foreground/70">Card number</p>
                  <p className="mt-1 break-all font-mono text-lg font-medium tabular-nums">{card.card_number}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                <span className="text-muted-foreground">Issued</span>
                <time dateTime={card.issued_on} className="font-medium">{formatLoyaltyCardDate(card.issued_on)}</time>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add PayFlow Loyalty card</DialogTitle>
            <DialogDescription>Enter the loyalty card number and choose its class. The issue date is set to today.</DialogDescription>
          </DialogHeader>
          <form onSubmit={createCard} className="space-y-4">
            <div>
              <Label htmlFor="loyalty-card-number">Card number</Label>
              <Input
                id="loyalty-card-number"
                className="mt-1.5 font-mono"
                value={cardNumber}
                onChange={(event) => setCardNumber(event.target.value)}
                maxLength={32}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <Label htmlFor="loyalty-card-class">Class</Label>
              <Select value={cardClass} onValueChange={(value) => setCardClass(value as LoyaltyCardClass)}>
                <SelectTrigger id="loyalty-card-class" className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {loyaltyCardClasses.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between border-y border-border py-3 text-sm">
              <span className="text-muted-foreground">Issue date</span>
              <time dateTime={getTodayLocalDate()} className="font-medium">{formatLoyaltyCardDate(getTodayLocalDate())}</time>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving || !cardNumber.trim()}>{saving ? "Saving…" : "Save card"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}