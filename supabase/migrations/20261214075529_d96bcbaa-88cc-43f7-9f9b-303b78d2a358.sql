DROP POLICY "loyalty cards read own or admin" ON public.loyalty_cards;
DROP POLICY "loyalty cards insert own" ON public.loyalty_cards;
DROP POLICY "loyalty cards update own" ON public.loyalty_cards;
DROP POLICY "loyalty cards delete own" ON public.loyalty_cards;
CREATE POLICY "loyalty cards read own or admin" ON public.loyalty_cards FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "loyalty cards insert own" ON public.loyalty_cards FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "loyalty cards update own" ON public.loyalty_cards FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "loyalty cards delete own" ON public.loyalty_cards FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);