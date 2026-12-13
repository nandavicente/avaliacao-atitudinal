import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

assert.ok(url && key, "Variáveis de ambiente não configuradas.");

const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

async function executarTestes() {
  console.log("Iniciando os testes do Supabase...\n");

  // TESTE 1 - Listagem de estudantes
  const { data: estudantes, error } = await supabase
    .from("students")
    .select("*")
    .order("registration");

  assert.ifError(error);
  assert.equal(estudantes.length, 15);

  console.log("[OK] Listagem de estudantes");
  console.log("Total:", estudantes.length);

  // TESTE 2 - Busca por estudante existente
  const idExistente = estudantes[0].id;

  const { data: estudante, error: erroBusca } = await supabase
    .from("students")
    .select("*")
    .eq("id", idExistente)
    .maybeSingle();

  assert.ifError(erroBusca);
  assert.ok(estudante);
  assert.equal(estudante.id, idExistente);
  assert.equal(estudante.name, estudantes[0].name);

  console.log("\n[OK] Busca por estudante existente");
  console.log("Estudante:", estudante.name);

  // TESTE 3 - Busca por estudante inexistente
  const { data: inexistente, error: erroInexistente } =
    await supabase
      .from("students")
      .select("*")
      .eq("id", randomUUID())
      .maybeSingle();

  assert.ifError(erroInexistente);
  assert.equal(inexistente, null);

  console.log("\n[OK] Busca por estudante inexistente");

  // TESTE 4 - Verificação dos três status
  const statusValidos = ["active", "inactive", "transferred"];

  for (const status of statusValidos) {
    assert.ok(
      estudantes.some((estudante) => estudante.status === status)
    );
  }

  console.log("\n[OK] Todos os status estão presentes");

  // TESTE 5 - IDs e matrículas duplicados
  const ids = estudantes.map((estudante) => estudante.id);

  const matriculas = estudantes.map(
    (estudante) => estudante.registration
  );

  assert.equal(new Set(ids).size, estudantes.length);

  assert.equal(new Set(matriculas).size, estudantes.length);

  console.log("\n[OK] Nenhum ID ou matrícula duplicada");

  // TESTE 6 - Validação dos campos
  for (const estudante of estudantes) {
    assert.ok(estudante.name.trim().length > 0);
    assert.ok(estudante.registration.trim().length > 0);
    assert.ok(statusValidos.includes(estudante.status));

    assert.equal(
      typeof estudante.guardian_access_authorized,
      "boolean"
    );

    assert.ok(Number.isFinite(Date.parse(estudante.birth_date)));
    assert.ok(Number.isFinite(Date.parse(estudante.created_at)));
    assert.ok(Number.isFinite(Date.parse(estudante.updated_at)));
  }

  console.log("\n[OK] Campos dos estudantes válidos");

  console.log("\nTodos os testes foram concluídos com sucesso!");
}

executarTestes().catch((erro) => {
  console.error("\nFalha durante os testes:", erro);
  process.exitCode = 1;
});