-- Habilita extensão para geração de UUIDs
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabela principal de estudantes (sem RLS neste marco)
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  registration TEXT NOT NULL UNIQUE,
  birth_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'transferred')),
  guardian_access_authorized BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índice para consultas frequentes por status
CREATE INDEX IF NOT EXISTS idx_students_status ON public.students (status);