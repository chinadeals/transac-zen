CREATE TABLE public.loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_number TEXT NOT NULL,
  card_class TEXT NOT NULL CHECK (card_class IN ('Classic', 'Silver', 'Gold', 'Platinum')),
  issued_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT loyalty_cards_user_card_number_key UNIQUE (user_id, card_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.loyalty_cards TO authenticated;
GRANT ALL ON public.loyalty_cards TO service_role;
ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "loyalty cards read own or admin" ON public.loyalty_cards FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "loyalty cards insert own" ON public.loyalty_cards FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "loyalty cards update own" ON public.loyalty_cards FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "loyalty cards delete own" ON public.loyalty_cards FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
CREATE INDEX loyalty_cards_user_created_at_idx ON public.loyalty_cards (user_id, created_at DESC);
CREATE TRIGGER trg_loyalty_cards_updated BEFORE UPDATE ON public.loyalty_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();