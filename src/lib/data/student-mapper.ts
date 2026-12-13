import type { Database } from "@/types/database.types";
import type { Student, StudentStatus } from "@/types/domain";

type StudentRow = Database["public"]["Tables"]["students"]["Row"];

// Converte o status do banco para o tipo do domínio.
function parseStatus(status: string): StudentStatus {
  if (
    status === "active" ||
    status === "inactive" ||
    status === "transferred"
  ) {
    return status;
  }

  throw new Error("Status de estudante inválido.");
}

// Converte os dados do banco para o modelo Student.
export function toStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.name,
    registration: row.registration,
    birthDate: `${row.birth_date}T00:00:00Z`,
    status: parseStatus(row.status),
    guardianAccessAuthorized: row.guardian_access_authorized,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}