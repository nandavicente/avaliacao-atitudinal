# Sistema Web de Avaliação Atitudinal

Marco de Produção 1: Modelo de Domínio e Interface Mock.

Sistema web para registrar e acompanhar a avaliação atitudinal de estudantes do Ensino Básico (Fundamental I, II e Médio), com cenário piloto no Ensino Médio Integrado do IFNMG Campus Montes Claros.

**Escopo da equipe:** nossa visão de avaliação atitudinal é a do **registro formativo do dia a dia**. O professor registra, em poucos toques, uma observação sobre uma dimensão atitudinal do estudante (responsabilidade, colaboração, autonomia, participação e respeito e convivência), sem nota e sem ranking. A partir desses registros, estudante e responsável acompanham a evolução, o estudante faz sua autoavaliação e recebe devolutivas, e a coordenação recebe alertas precoces e registra intervenções. Turmas, papéis, frequência e notas vêm do sistema acadêmico **Cajuí**.

Disciplina: Desenvolvimento Web e Engenharia de Software · Professor: Luis Antonio Guisso Lopes · IFNMG Campus Montes Claros.

## Integrantes

- João Victor
- Kaylane
- Maria Fernanda Vicente
- Victor Alexandre

## Como executar

Versões esperadas: **Node.js 20.9 ou superior** (testado com Node 22) e **npm 10 ou superior**.

```bash
npm install
npm run dev
```

Depois, abra <http://localhost:3000>. A página inicial redireciona para a listagem de estudantes em `/lab/students`.

Outros comandos úteis:

```bash
npm run typecheck      # gera os tipos de rota e roda tsc --noEmit
npm run lint           # ESLint
npm run format:check   # verifica a formatação (Prettier)
npm run format         # corrige a formatação
npx tsx scripts/test-students.ts   # testes da camada mock
```

## Árvore de arquivos produzidos

```
public/
├── uml.png                          Diagrama de classes (modelo de domínio, sem tecnologia)
└── der.png                          Diagrama entidade-relacionamento (PostgreSQL)
src/
├── types/
│   └── domain.ts                    Tipos do domínio e ActionResult<T>; fonte da verdade dos tipos
├── lib/data/
│   ├── students.ts                  15 estudantes fictícios (readonly, verificados contra Student)
│   └── index.ts                     Funções listStudents e getStudent com latência simulada
├── components/students/
│   ├── student-card.tsx             StudentCard: exibe um estudante (apenas apresentação)
│   └── student-card.module.css      Estilos do card e dos selos de status
└── app/
    ├── page.tsx                     Redireciona a página inicial para /lab/students
    ├── layout.tsx                   Layout raiz (lang pt-BR e título do sistema)
    └── lab/students/
        └── page.tsx                 StudentsPage: busca os estudantes e trata os quatro estados
scripts/
└── test-students.ts                 Testes da camada mock
```

## Decisões de modelagem

### Artefato 1. Diagrama de classes (UML)

![Diagrama de classes](public/uml.png)

O diagrama de classes descreve o domínio sem mencionar tecnologia, e o estudante é a entidade central: quase todas as outras se ligam diretamente a `Student` (matrícula, avaliações, autoavaliações, devolutivas, intervenções e responsáveis). Professor e dimensão atitudinal chegam ao estudante por meio da avaliação.

- **Identificador agnóstico:** O identificador aparece como `id: Identificador`. A escolha por UUID é uma decisão do ER, que acrescenta as chaves primárias.
- **Turma e matrícula:** O estudante não se liga diretamente à turma, e sim por `Enrollment`, uma matrícula por ano letivo. A turma muda a cada ano, e optamos por manter o histórico, porque avaliações e autoavaliações antigas continuam ligadas à turma em que foram feitas. `registration` continua em `Student` como identificador natural na escola.
- **Ano letivo em um só lugar:** O ano fica apenas em `ClassGroup`: "1º A 2026" e "1º A 2027" são turmas diferentes, e o `Enrollment` herda o ano pela turma. Assim, uma matrícula não consegue apontar para uma turma de outro ano.
- **Avaliação e turma:** `AttitudeEvaluation` não aponta para a turma. A turma do momento da observação é obtida pela matrícula ativa na `date` da avaliação (quando `date` está entre `startDate` e `endDate`), evitando guardar a mesma informação duas vezes.
- **`date` × `createdAt`:** `date` é o dia da aula em que a atitude foi observada; `createdAt` é quando o registro entrou no sistema, que pode ser depois (por exemplo, um registro feito sem internet e enviado mais tarde).
- **Avaliação sem nota:** O registro do professor é formativo e classificado por `RecordType` (avanço, ponto de atenção ou observação), nunca por nota, seguindo a salvaguarda ética do projeto contra classificar e ranquear estudantes.
- **`AttitudeScore` × `RecordType`:** O Marco usa `AttitudeScore` como exemplo de "nota da avaliação". No nosso modelo, a escala `AttitudeScore` (1 a 4: Ainda não, Às vezes, Quase sempre, Sempre) é usada apenas na autoavaliação (`SelfAssessment`), enquanto a avaliação do professor usa `RecordType`.
- **`birthDate`:** Serve para a regra dos 18 anos: a partir dessa idade, o próprio estudante decide se o responsável mantém o acesso (`guardianAccessAuthorized`). Por ser dado pessoal, só a escola e o próprio titular podem vê-lo (LGPD).
- **`SelfAssessment` sem `updatedAt`:** A autoavaliação é imutável depois de enviada, porque a devolutiva compara a visão do professor com a resposta original do estudante. `schoolYear` e `term` (bimestre, de 1 a 4) indicam o período avaliado, que não é necessariamente a data de criação do registro.
- **Multiplicidades e composição:** Toda associação tem multiplicidade nos dois lados. Matrículas, avaliações, autoavaliações, devolutivas e intervenções não existem sem o estudante (composição), o que no ER vira `ON DELETE CASCADE`.

### Artefato 2. Diagrama Entidade-Relacionamento (PostgreSQL)

![Diagrama entidade-relacionamento](public/der.png)

O Diagrama ER traduz diretamente o Diagrama de Classes (UML) para o modelo relacional do **PostgreSQL**, garantindo correspondência exata entre as entidades conceituais e as tabelas do banco.

#### Alinhamento entre UML e ER

- **Mapeamento 1:1 de classes e atributos:** Todas as 10 classes do UML foram convertidas em tabelas seguindo a convenção `snake_case` (ex.: `AttitudeEvaluation` → `attitude_evaluations`, `birthDate` → `birth_date`).
- **Resolução de relacionamentos N:N:** As duas associações muitos-para-muitos do UML (`Guardian` ↔ `Student` e `Teacher` ↔ `ClassGroup`) foram materializadas nas tabelas associativas `student_guardians` e `teacher_class_groups`, com restrição `UNIQUE` nos pares de chaves estrangeiras para evitar vínculos duplicados.
- **Coerência de imutabilidade:** Assim como no UML, a tabela `self_assessments` (e as tabelas associativas) não possui `updated_at`, pois autoavaliações não são editadas após o envio.

#### Decisões de modelagem no PostgreSQL

- **Chaves primárias (`UUID`):** Todas as tabelas utilizam `id UUID PRIMARY KEY` em vez de `SERIAL`, evitando expor a ordem de criação dos registros e garantindo segurança em URLs.
- **Datas e horários (`TIMESTAMPTZ`):** Todas as tabelas possuem `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` e, nas tabelas mutáveis, `updated_at TIMESTAMPTZ`, preservando o fuso horário em todos os instantes.
- **Enumerações e tipos numéricos:** As enumerações do UML foram traduzidas para restrições `CHECK` (`students.status`, `attitude_evaluations.type` e `self_assessments.score`). A pontuação da autoavaliação usa `INTEGER` (escala 1 a 4), evitando imprecisões de `FLOAT`.
- **Unicidade e integridade referencial:** Campos de identificação natural receberam `UNIQUE` (`students.registration`, `teachers.email`, `guardians.email` e `attitude_categories.name`). Chaves estrangeiras que representam composição ligada ao estudante utilizam `ON DELETE CASCADE` para evitar registros órfãos.
- **Campos opcionais:** `enrollments.end_date` (matrícula ainda ativa), `attitude_evaluations.note` e `self_assessments.comment` (observação qualitativa opcional) e `feedbacks.published_at` (devolutiva em rascunho) permitem `NULL`.
- **Índices de consulta frequente:** Foram definidos índices para otimizar as consultas principais do sistema — como `idx_attitude_evaluations_student_date` em `(student_id, date)` para o histórico e alerta precoce, `idx_enrollments_class_group` para a listagem de turmas e `idx_students_status` para filtros de status. As restrições de `CHECK`, `ON DELETE CASCADE` e índices estão resumidos na legenda do diagrama para facilitar a leitura.

### Artefato 3. Tipos em `src/types/domain.ts`

O arquivo `domain.ts` é a fonte da verdade dos tipos do sistema. Cada classe do UML tem um `type` correspondente, e as duas tabelas associativas do ER também ganharam tipos (`StudentGuardian` e `TeacherClassGroup`). Utilizamos `type` em vez de `interface`, já que não há herança no domínio.

As enumerações foram modeladas como uniões de literais (`StudentStatus`, `RecordType` e `AttitudeScore`) e não como `enum`, porque uniões não geram código em runtime e funcionam melhor com narrowing. As datas são strings ISO 8601 com sufixo `Z`, já que o tipo `Date` não é adequado para transportar dados entre camadas, e os campos opcionais (`endDate`, `note`, `comment` e `publishedAt`) são representados como `T | null`. As chaves estrangeiras aparecem como `studentId`, `teacherId`, `categoryId` e afins, pois o tipo representa o registro que trafega entre as camadas.

O tipo `ActionResult<T>` segue o livro (seção 3.4.12) e já está pronto para as Server Actions do Capítulo 14, obrigando quem chama a tratar os casos `ok: true` e `ok: false` antes de acessar o dado. O arquivo não contém `any` e compila com `npm run typecheck`.

### Artefato 4. Camada mock com dados de estudante

Optamos por cadastrar 15 estudantes fictícios para testar a interface com diferentes registros, contemplando os três status definidos no modelo de domínio: `active`, `inactive` e `transferred`.

Utilizamos UUIDs como identificadores para manter a compatibilidade com o modelo do banco de dados e armazenamos as matrículas como strings, evitando a perda de possíveis zeros à esquerda. Também utilizamos `as const` e `satisfies readonly Student[]` para evitar alterações acidentais no mock e verificar se os dados estão de acordo com o tipo `Student`.

### Artefato 5. Camada mock com consultas e latência

Implementamos as funções assíncronas `listStudents()` e `getStudent()` com uma latência simulada de 750 ms, permitindo que a interface apresente o estado de carregamento.

Na listagem, utilizamos o método `map()` junto ao operador spread para retornar um novo array com cópias dos estudantes, evitando que alterações nos dados retornados afetem o mock original.

Para a busca individual, utilizamos o método `find()`, por ser simples e suficiente para a quantidade de registros. Quando o estudante é encontrado, retornamos uma cópia de seus dados; caso contrário, retornamos `null`.

Separamos os dados das funções de consulta para facilitar a futura integração com o banco de dados, sem precisar modificar a forma como os componentes acessam essas informações.

#### Testes da camada mock

Criamos o arquivo `scripts/test-students.ts` para verificar o funcionamento das consultas e a consistência dos dados. Foram realizados dez testes, todos concluídos com sucesso, incluindo a validação dos identificadores, das datas, dos status, da latência e da independência dos objetos retornados.

Para executar os testes:

```bash
npx tsx scripts/test-students.ts
```

### Artefato 6. Componente `StudentCard`

O componente `StudentCard` é uma unidade de apresentação: recebe um `Student` por meio de `StudentCardProps` e apenas o exibe. Ele não busca dados e não utiliza `useState` nem `useEffect`, já que quem busca é a página.

O card mostra nome, matrícula e o status escrito de forma legível (Ativo, Inativo ou Transferido). Para a tradução do status, utilizamos um `Record<StudentStatus, string>`, de modo que o compilador acusa caso algum status fique sem rótulo. Utilizamos HTML semântico (`<article>` com `aria-label`, `<header>` para o nome e `<dl>` para os dados), e os estilos ficam em `student-card.module.css`, com uma cor de selo para cada status, sempre acompanhada do texto para que a informação não dependa só da cor.

### Artefato 7. Página `StudentsPage`

A página `/lab/students` busca os estudantes por meio de `listStudents()` dentro de um `useEffect` executado na montagem, com a flag `cancelled` no cleanup para não atualizar o estado de um componente que já foi desmontado.

A página implementa os quatro estados: carregamento ("Carregando estudantes...", com `role="status"`), erro (mensagem com `role="alert"`), vazio ("Nenhum estudante encontrado.", com `role="status"`) e sucesso (a lista de cards, com o total de estudantes). O estado vazio não é armazenado, sendo derivado de `students.length === 0`. A lista utiliza `key={student.id}` e nunca o índice, porque a chave precisa continuar estável quando a lista for filtrada ou reordenada.

A página inicial (`src/app/page.tsx`) redireciona para `/lab/students`, que é o ponto de entrada da interface mock.
