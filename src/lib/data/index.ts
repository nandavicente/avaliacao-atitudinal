import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Student } from "@/types/domain";
import { toStudent } from "./student-mapper";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Retorna todos os estudantes cadastrados no banco.
export async function listStudents(): Promise<Student[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("registration", { ascending: true });

  if (error) {
    console.error("Erro ao listar estudantes:", error.message);

    throw new Error("Não foi possível carregar os estudantes.");
  }

  return data.map(toStudent);
}

// Busca um estudante pelo seu ID.
export async function getStudent(
  id: string
): Promise<Student | null> {
  if (!UUID_PATTERN.test(id)) {
    return null;
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Erro ao buscar estudante:", error.message);

    throw new Error("Não foi possível carregar o estudante.");
  }

  if (!data) {
    return null;
  }

  return toStudent(data);
}