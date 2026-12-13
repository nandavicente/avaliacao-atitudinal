-- Permite acesso ao schema public.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Remove as permissões anteriores da tabela.
REVOKE ALL PRIVILEGES
ON TABLE public.students
FROM PUBLIC, anon, authenticated;

-- Concede exclusivamente permissão de leitura.
GRANT SELECT
ON TABLE public.students
TO anon, authenticated;