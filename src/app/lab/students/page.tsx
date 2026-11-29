
"use client";

import { useEffect, useState } from "react";
import { StudentCard } from "@/components/students/student-card";
import { listStudents } from "@/lib/data";
import type { Student } from "@/types/domain";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      try {
        const data = await listStudents();

        if (!cancelled) {
          setStudents(data);
        }
      } catch {
        if (!cancelled) {
          setError("Não foi possível carregar os estudantes.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Estudantes</h1>

      {isLoading ? (
        <p role="status">Carregando estudantes...</p>
      ) : error !== null ? (
        <p role="alert">{error}</p>
      ) : students.length === 0 ? (
        <p role="status">Nenhum estudante encontrado.</p>
      ) : (
        <section aria-label="Lista de estudantes">
          <p role="status" className="mb-4">
            Total de estudantes: {students.length}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <StudentCard key={student.id} student={student} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
