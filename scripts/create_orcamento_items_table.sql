CREATE TABLE IF NOT EXISTS orcamento_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  orcamento_id UUID REFERENCES public.orcamentos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  quantidade NUMERIC NOT NULL,
  preco_unitario NUMERIC NOT NULL,
  total NUMERIC NOT NULL
);

ALTER TABLE orcamento_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view budget items if they own the budget." ON orcamento_items
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.orcamentos WHERE orcamentos.id = orcamento_id AND orcamentos.user_id = auth.uid()));

CREATE POLICY "Users can insert budget items if they own the budget." ON orcamento_items
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.orcamentos WHERE orcamentos.id = orcamento_id AND orcamentos.user_id = auth.uid()));

CREATE POLICY "Users can update budget items if they own the budget." ON orcamento_items
  FOR UPDATE USING (EXISTS (SELECT 1 FROM public.orcamentos WHERE orcamentos.id = orcamento_id AND orcamentos.user_id = auth.uid()));

CREATE POLICY "Users can delete budget items if they own the budget." ON orcamento_items
  FOR DELETE USING (EXISTS (SELECT 1 FROM public.orcamentos WHERE orcamentos.id = orcamento_id AND orcamentos.user_id = auth.uid()));
