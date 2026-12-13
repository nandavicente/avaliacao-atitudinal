"use client";

import { useEffect, useState } from "react";
import { StudentCard } from "@/components/students/student-card";
import { listStudents } from "@/lib/data";
import type { Student } from "@/types/domain";
import { ThemeToggle } from "@/components/ui/theme-toggle";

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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="border-border mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary mb-2 text-sm font-medium">
            Avaliação Atitudinal
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Estudantes
          </h1>
          <p className="text-muted mt-2">
            Consulte a lista e o status dos estudantes.
          </p>
        </div>

        <ThemeToggle />
      </header>

      {isLoading ? (
        <p role="status" className="text-muted">
          Carregando estudantes...
        </p>
      ) : error !== null ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : students.length === 0 ? (
        <p role="status" className="text-muted">
          Nenhum estudante encontrado.
        </p>
      ) : (
        <section aria-label="Lista de estudantes">
          <p role="status" className="text-muted mb-4 text-sm">
            Total de estudantes: {students.length}
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <StudentCard key={student.id} student={student} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
