"use client";

import { getStudent } from "@/lib/data";
import type { Student, StudentStatus } from "../../types/domain";
import styles from "./student-card.module.css";

type StudentCardPropriedades = {
  //aq pra definir quais informacoes o componente devera receber
  student: Student;
};

const STATUS_LABELS: Record<StudentStatus, string> = {
  //record relaciona chaves e valores, no caso a studentstatus
  active: "Ativo",
  inactive: "Inativo",
  transferred: "Transferido"
};

const STATUS_STYLES: Record<StudentStatus, string> = {
  active: styles.active,
  inactive: styles.inactive,
  transferred: styles.transferred
};

export function StudentCard({ student }: StudentCardPropriedades) {
  return (
    <article className={styles.card} aria-label={`Estudante: ${student.name}`}>
      <header className={styles.header}>
        <h2 className={styles.name}>{student.name}</h2>
      </header>

      <dl className={styles.details}>
        <dt>Matrícula</dt>
        <dd>{student.registration}</dd>
        <dt>Status</dt>
        <dd>
            <span className={`${styles.status} ${STATUS_STYLES[student.status]}`}>
                {STATUS_LABELS[student.status]}
            </span>
        </dd>
      </dl>
    </article>
  );
}
