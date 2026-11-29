This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

Etapa 2:
## Diagrama Entidade-Relacionamento (PostgreSQL)

O Diagrama ER traduz diretamente o Diagrama de Classes (UML) para o modelo relacional do **PostgreSQL**, garantindo correspondência exata entre as entidades conceituais e as tabelas do banco.

### Alinhamento entre UML e ER
* **Mapeamento 1:1 de classes e atributos:** Todas as 10 classes do UML foram convertidas em tabelas seguindo a convenção `snake_case` (ex.: `AttitudeEvaluation` → `attitude_evaluations`, `birthDate` → `birth_date`).
* **Resolução de relacionamentos N:N:** As duas associações muitos-para-muitos do UML (`Guardian` ↔ `Student` e `Teacher` ↔ `ClassGroup`) foram materializadas nas tabelas associativas `student_guardians` e `teacher_class_groups`, com restrição `UNIQUE` nos pares de chaves estrangeiras para evitar vínculos duplicados.
* **Coerência de imutabilidade:** Assim como no UML, a tabela `self_assessments` (e as tabelas associativas) não possui `updated_at`, pois autoavaliações não são editadas após o envio.

### Decisões de modelagem no PostgreSQL
* **Chaves primárias (`UUID`):** Todas as tabelas utilizam `id UUID PRIMARY KEY` em vez de `SERIAL`, evitando expor a ordem de criação dos registros e garantindo segurança em URLs.
* **Datas e horários (`TIMESTAMPTZ`):** Todas as tabelas possuem `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` e, nas tabelas mutáveis, `updated_at TIMESTAMPTZ`, preservando o fuso horário em todos os instantes.
* **Enumerações e tipos numéricos:** As enumerações do UML foram traduzidas para restrições `CHECK` (`students.status`, `attitude_evaluations.type` e `self_assessments.score`). A pontuação da autoavaliação usa `INTEGER` (escala 1 a 4), evitando imprecisões de `FLOAT`.
* **Unicidade e integridade referencial:** Campos de identificação natural receberam `UNIQUE` (`students.registration`, `teachers.email`, `guardians.email` e `attitude_categories.name`). Chaves estrangeiras que representam composição ligada ao estudante utilizam `ON DELETE CASCADE` para evitar registros órfãos.
* **Campos opcionais:** `enrollments.end_date` (matrícula ainda ativa), `attitude_evaluations.note` e `self_assessments.comment` (observação qualitativa opcional) e `feedbacks.published_at` (devolutiva em rascunho) permitem `NULL`.
* **Índices de consulta frequente:** Foram definidos índices para otimizar as consultas principais do sistema — como `idx_attitude_evaluations_student_date` em `(student_id, date)` para o histórico e alerta precoce, `idx_enrollments_class_group` para a listagem de turmas e `idx_students_status` para filtros de status. As restrições de `CHECK`, `ON DELETE CASCADE` e índices estão resumidos na legenda do diagrama para facilitar a leitura.

Etapa 4:
### Mock de estudantes

Optamos por cadastrar 15 estudantes fictícios para testar a interface com diferentes registros, contemplando os três status definidos no modelo de domínio: `active`, `inactive` e `transferred`.

Utilizamos UUIDs como identificadores para manter a compatibilidade com o modelo do banco de dados e armazenamos as matrículas como strings, evitando a perda de possíveis zeros à esquerda. Também utilizamos `as const` e `satisfies readonly Student[]` para evitar alterações acidentais no mock e verificar se os dados estão de acordo com o tipo `Student`.

### Funções de consulta

Implementamos as funções assíncronas `listStudents()` e `getStudent()` com uma latência simulada de 750 ms, permitindo que a interface apresente o estado de carregamento.

Na listagem, utilizamos o método `map()` junto ao operador spread para retornar um novo array com cópias dos estudantes, evitando que alterações nos dados retornados afetem o mock original.

Para a busca individual, utilizamos o método `find()`, por ser simples e suficiente para a quantidade de registros. Quando o estudante é encontrado, retornamos uma cópia de seus dados; caso contrário, retornamos `null`.

Separamos os dados das funções de consulta para facilitar a futura integração com o banco de dados, sem precisar modificar a forma como os componentes acessam essas informações.

### Testes da camada mock

Criamos o arquivo `scripts/test-students.ts` para verificar o funcionamento das consultas e a consistência dos dados. Foram realizados dez testes, todos concluídos com sucesso, incluindo a validação dos identificadores, das datas, dos status, da latência e da independência dos objetos retornados.

Para executar os testes:

```bash
npx tsx scripts/test-students.ts
```
