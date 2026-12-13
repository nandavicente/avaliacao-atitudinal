import Link from "next/link";
import { StudentCard } from "@/components/students/student-card";
import { listStudents } from "@/lib/data";
export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const students = await listStudents();

  if (students.length === 0) {
    return <p role="status">Nenhum estudante encontrado.</p>;
  }

  return (
    <section aria-label="Lista de estudantes" className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <p role="status" className="mb-4">
        Total de estudantes: {students.length}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {students.map((student) => (
          <Link
            key={student.id}
            href={`/students/${student.id}`}
            className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <StudentCard student={student} />
          </Link>
        ))}
      </div>
    </section>
  );
}