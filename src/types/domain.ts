
 // Tipos utilizados pelo sistema de avaliação atitudinal

// Valores permitidos para status, registros e pontuações
export type StudentStatus = "active" | "inactive" | "transferred";
export type RecordType = "advance" | "attention" | "observation";
export type AttitudeScore = 1 | 2 | 3 | 4;

export type Student = {
  id: string;
  name: string;
  registration: string;
  birthDate: string;
  status: StudentStatus;
  guardianAccessAuthorized: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Teacher = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type Guardian = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type ClassGroup = {
  id: string;
  name: string;
  course: string;
  schoolYear: number;
  createdAt: string;
  updatedAt: string;
};

// Matrícula
export type Enrollment = {
  id: string;
  studentId: string;
  classGroupId: string;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AttitudeCategory = {
  id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

// Avaliação atitudinal
export type AttitudeEvaluation = {
  id: string;
  teacherId: string;
  studentId: string;
  categoryId: string;
  date: string;
  type: RecordType;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

// Devolutiva
export type Feedback = {
  id: string;
  teacherId: string;
  studentId: string;
  text: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// Autoavaliação
export type SelfAssessment = {
  id: string;
  studentId: string;
  categoryId: string;
  schoolYear: number;
  term: number;
  score: AttitudeScore;
  comment: string | null;
  createdAt: string;
};

export type Intervention = {
  id: string;
  studentId: string;
  description: string;
  communicatedToFamily: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StudentGuardian = {
    id: string;
    studentId: string;
    guardianId: string;
    createdAt: string;
};

export type TeacherClassGroup = {
    id: string;
    teacherId: string;
    classGroupId: string;
    createdAt: string;
};

// Resultado de uma operação do sistema (padrão do livro, seção 3.4.12)
export type ActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: string;
        message: string;
        fields?: Record<string, string[]>;
      };
    };
