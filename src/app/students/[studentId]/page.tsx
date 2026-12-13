import { notFound } from "next/navigation";
import { getStudent } from "@/lib/data";
import type { StudentStatus } from "@/types/domain";
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<StudentStatus, string> = {
  active: "Ativo",
  inactive: "Inativo",
  transferred: "Transferido",
};

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function formatDateTime(isoDate: string) {
  return new Date(isoDate).toLocaleString("pt-BR");
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = await getStudent(studentId);

  if (!student) {
    notFound();
  }

  return (
    <article className="rounded-xl border p-6">
      <h2 className="mb-4 text-xl font-semibold">{student.name}</h2>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold">Matrícula</dt>
          <dd className="text-sm">{student.registration}</dd>
        </div>

        <div>
          <dt className="text-sm font-semibold">Status</dt>
          <dd className="text-sm">{STATUS_LABELS[student.status]}</dd>
        </div>

        <div>
          <dt className="text-sm font-semibold">Data de nascimento</dt>
          <dd className="text-sm">{formatDate(student.birthDate)}</dd>
        </div>

        <div>
          <dt className="text-sm font-semibold">
            Acesso do responsável autorizado
          </dt>
          <dd className="text-sm">
            {student.guardianAccessAuthorized ? "Sim" : "Não"}
          </dd>
        </div>

        <div>
          <dt className="text-sm font-semibold">Criado em</dt>
          <dd className="text-sm">{formatDateTime(student.createdAt)}</dd>
        </div>

        <div>
          <dt className="text-sm font-semibold">Atualizado em</dt>
          <dd className="text-sm">{formatDateTime(student.updatedAt)}</dd>
        </div>
      </dl>
    </article>
  );
}