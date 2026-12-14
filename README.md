# Sistema Web de Avaliação Atitudinal

Marco de Produção 1: Modelo de Domínio e Interface Mock.
Marco de Produção 2: Componentes, Banco e Visualização.

**URL pública (Vercel):** https://avaliacao-atitudinal-zeta.vercel.app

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

## Marco 2: Componentes, Banco e Visualização

Esta seção documenta o que foi acrescentado no Marco 2. As seções acima descrevem o Marco 1 e foram mantidas como registro. Onde houver diferença, valem as instruções desta seção: a interface passou de `/lab/students` para `/students`, os dados agora vêm do Supabase e os testes do mock foram substituídos pelos testes da leitura no banco.

### Stack

- Node.js 24 e npm
- Next.js 16 (App Router) e React 19
- TypeScript 5
- Tailwind CSS 4, class-variance-authority, clsx e tailwind-merge
- Supabase (PostgreSQL), com `@supabase/supabase-js` e `@supabase/ssr`
- Vercel (hospedagem)

### Pré-requisitos

- Node.js 24 e npm
- Docker Desktop em execução (o Supabase local roda em containers)
- Conta no Supabase (projeto remoto)
- Conta na Vercel (deploy)

### Como executar

```bash
npm install
cp .env.example .env.local
npx supabase start
npx supabase db reset
npm run dev
```

- O `supabase start` mostra no final a URL da API e a chave publicável. Copie esses valores para o `.env.local`.
- O `supabase db reset` recria o banco local, aplica as migrações e executa o seed.
- Abra <http://localhost:3000>. A página inicial redireciona para a listagem em `/students`.
- O Supabase Studio fica em <http://localhost:54323>.

Outros comandos úteis:

```bash
npm run build          # build de produção
npm run typecheck      # gera os tipos de rota e roda tsc --noEmit
npm run lint           # ESLint
npm run format:check   # verifica a formatação (Prettier)
npm run format         # corrige a formatação
npm run types          # regenera src/types/database.types.ts a partir do schema
npm run test:students  # testa a leitura de estudantes no Supabase
```

#### Variáveis de ambiente

| Variável | Onde obter |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Saída do `supabase start` (local) ou Supabase → Settings → API (remoto) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Saída do `supabase start` (local) ou Supabase → Settings → API (remoto) |

O `.env.local` não é versionado. O `.env.example` traz apenas os nomes das variáveis.

### Deploy

1. As migrações foram aplicadas no projeto Supabase remoto com `npx supabase link --project-ref <ref>` e `npx supabase db push`.
2. O seed foi executado manualmente no SQL Editor do Supabase remoto, porque o `db push` aplica apenas migrações.
3. O repositório foi conectado à Vercel, que detectou o Next.js automaticamente.
4. Em Settings → Environment Variables, foram cadastradas as duas variáveis acima, com os valores do projeto remoto, para Production, Preview e Development.
5. Cada push na `main` gera um novo deploy, e cada pull request gera um preview.

URL pública: https://COLOCAR-A-URL.vercel.app

### Árvore de arquivos (Marco 2)

```
public/
├── uml.png                                   Diagrama de classes (modelo de domínio, sem tecnologia)
└── der.png                                   Diagrama entidade-relacionamento (PostgreSQL)
src/
├── app/
│   ├── layout.tsx                            Layout raiz: fontes, script anti-FOUC e metadados
│   ├── page.tsx                              Redireciona a página inicial para /students
│   ├── not-found.tsx                         Página 404 personalizada
│   ├── globals.css                           Design tokens (claro e escuro) e @theme inline
│   └── students/
│       ├── layout.tsx                        Cabeçalho comum à listagem e ao detalhe
│       ├── page.tsx                          Listagem de estudantes (Server Component)
│       ├── loading.tsx                       Estado de carregamento
│       ├── error.tsx                         Estado de erro com botão de tentar novamente
│       └── [studentId]/
│           ├── layout.tsx                    Link de volta para a listagem
│           └── page.tsx                      Detalhe do estudante (Server Component)
├── components/
│   ├── students/
│   │   ├── student-card.tsx                  StudentCard: exibe um estudante (apenas apresentação)
│   │   └── student-card.module.css           Estilos do card e dos selos de status
│   └── ui/
│       ├── button.tsx                        Botão com variantes (CVA)
│       ├── text-field.tsx                    Campo de texto com variantes (CVA)
│       └── theme-toggle.tsx                  Alternância entre tema claro e escuro
├── lib/
│   ├── supabase/
│   │   ├── client.ts                         Cliente Supabase para Client Components
│   │   └── server.ts                         Cliente Supabase para o servidor (cookies)
│   ├── data/
│   │   ├── index.ts                          listStudents e getStudent consultando o Supabase
│   │   ├── student-mapper.ts                 Converte a linha do banco para o tipo Student
│   │   └── students.ts                       Mock do Marco 1 (não é mais usado na leitura)
│   └── utils/
│       └── utils.ts                          Função cn() para compor classes
└── types/
    ├── domain.ts                             Tipos do domínio e ActionResult<T>
    └── database.types.ts                     Tipos gerados a partir do schema do banco
supabase/
├── config.jsonc                              Configuração do Supabase local
├── migrations/
│   ├── 20261212210609_initial_schema.sql     pgcrypto e tabela students
│   └── 20261213172142_students_read_access.sql  Permissão somente de leitura
└── seed.sql                                  15 estudantes fictícios
scripts/
└── test-students.mjs                         Testes da leitura no Supabase
```

### Testes da leitura no Supabase

O script `scripts/test-students.ts` do Marco 1 foi substituído por `scripts/test-students.mjs`, que testa a leitura no Supabase: a listagem dos 15 estudantes, a busca por um estudante existente, a busca por um id inexistente (que retorna `null`) e a presença dos três status.

```bash
npm run test:students
```

### Interface base (Capítulo 6)

A interface foi reorganizada com as rotas do App Router:

- `/` redireciona para `/students`.
- `/students` mostra a listagem: matrícula, nome e status, cada card com link para o detalhe.
- `/students/[studentId]` mostra todos os dados do estudante em uma `<dl>`, com link de volta para a listagem.
- `not-found.tsx` personaliza a página 404.
- `loading.tsx` e `error.tsx` cuidam dos estados de carregamento e de erro. O `error.tsx` é Client Component por causa do botão de tentar novamente.
- O layout de `students` mantém o cabeçalho comum montado entre a listagem e o detalhe.

**Por que listagem e detalhe em rotas separadas.** No App Router, cada pasta com um `page.tsx` vira uma rota, e o segmento dinâmico `[studentId]` captura o id da URL. Assim, cada estudante tem um endereço próprio (`/students/<uuid>`), que pode ser favoritado, compartilhado e acessado pelo botão "voltar" do navegador. Além disso, cada página busca apenas o que exibe: a listagem consulta todos os estudantes e o detalhe consulta um só. Os arquivos especiais (`loading.tsx`, `error.tsx` e `not-found.tsx`) passam a valer para cada rota sem código extra.

**Por que o layout aninhado.** O `layout.tsx` de `students/` envolve a listagem e o detalhe, e é renderizado dentro do layout raiz. Ele não é renderizado de novo quando o usuário navega entre as rotas filhas: só o conteúdo do `page.tsx` muda (seção 6.4.3). Por isso, o cabeçalho comum fica nesse layout e continua montado entre `/students` e `/students/[studentId]`. Já o link de volta só faz sentido no detalhe, então fica no `layout.tsx` de `[studentId]/`, sem poluir a listagem.

**Como o `params` é tratado.** No Next.js 16, `params` é uma Promise, e acessá-la de forma síncrona gera erro em tempo de execução (seção 6.4.4). A página de detalhe é um Server Component `async`, tipa a prop como `params: Promise<{ studentId: string }>` e faz `const { studentId } = await params` antes de consultar o banco. Nesse caso, os dois `await` são necessariamente sequenciais, porque a consulta depende do id. Por isso, não há waterfall para eliminar com `Promise.all` (seção 6.4.7).

### Banco de dados (Capítulo 8)

A Supabase CLI foi instalada como dependência de desenvolvimento. A migração inicial habilita `pgcrypto` e cria a tabela `students`:

| Coluna | Tipo e restrição |
| --- | --- |
| `id` | `UUID PRIMARY KEY DEFAULT gen_random_uuid()` |
| `name` | `TEXT NOT NULL`, CHECK de nome não vazio |
| `registration` | `TEXT NOT NULL UNIQUE` |
| `birth_date` | `DATE NOT NULL` |
| `status` | `TEXT NOT NULL`, CHECK em `active`, `inactive`, `transferred` |
| `guardian_access_authorized` | `BOOLEAN NOT NULL DEFAULT false` |
| `created_at` / `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` |

Há também um índice em `status`. Uma segunda migração concede apenas `SELECT` na tabela aos papéis `anon` e `authenticated`. O seed (`supabase/seed.sql`) insere os mesmos 15 estudantes do mock, com os três status.

**Por que só a tabela `students` neste marco.** O Marco 2 entrega a listagem e o detalhe de estudantes, e nenhuma tela usa ainda matrículas, avaliações ou responsáveis. Criar agora as outras nove tabelas do ER deixaria no banco um schema que nada lê nem testa. Como o schema evolui por migrações versionadas, cada tabela entra no marco em que a funcionalidade que a usa for construída, e o histórico de `supabase/migrations/` mostra essa evolução.

**Por que `pgcrypto`.** A chave primária usa `gen_random_uuid()`. Essa função já é nativa a partir do PostgreSQL 13, mas, seguindo o livro (seção 8.7.6), a migração habilita a extensão de forma explícita com `create extension if not exists pgcrypto`. Assim, a dependência fica documentada no próprio schema, e o `if not exists` torna o comando seguro mesmo quando a extensão já existe.

**Por que `registration` é UNIQUE e `status` tem CHECK.** As restrições ficam no banco, e não apenas no TypeScript, porque o banco é a última linha de defesa: o tipo `Student` só vale em tempo de compilação, e o banco aceita escritas vindas de qualquer origem (seed, SQL Editor, futuras Server Actions, importação do Cajuí). A matrícula é o identificador natural do estudante na escola, e duas linhas com a mesma matrícula seriam a mesma pessoa duplicada. O `UNIQUE` impede isso e ainda cria um índice que acelera a busca por matrícula. O `CHECK` em `status` reproduz no banco a união `StudentStatus` do domínio (`active`, `inactive`, `transferred`): um valor fora da lista é rejeitado na escrita, e o mapper pode confiar que o texto lido sempre corresponde a um status válido. Pela mesma razão, `name` tem um CHECK que recusa nome vazio.

**Por que o índice em `status`.** Essa decisão é do grupo e já estava no ER (`idx_students_status`). As consultas previstas para os próximos marcos filtram por status: a lista de turma e os alertas da coordenação consideram apenas estudantes ativos, e transferidos e inativos só aparecem em consultas de histórico. Com 15 linhas, o PostgreSQL faz leitura sequencial de qualquer forma. O índice prepara a tabela para o volume real, quando os estudantes vierem do Cajuí, e entrou já nesta migração para manter o banco alinhado ao ER.

**Por que ainda não há RLS, e o que a migração de permissão faz no lugar.** As políticas de RLS dependem de saber quem é o usuário (`auth.uid()`), e a autenticação só chega no Capítulo 10, com as políticas definitivas no Capítulo 11. Sem usuário, não há regra de acesso por pessoa para escrever. O livro resolve esse intervalo com uma política provisória de leitura, marcada como dívida técnica (seção 8.19.5). Nós optamos pelo caminho equivalente mais restrito: a segunda migração concede apenas `SELECT` aos papéis `anon` e `authenticated`, sem conceder `INSERT`, `UPDATE` ou `DELETE`. Com a chave publicável, qualquer um consegue ler os 15 estudantes fictícios, mas ninguém consegue alterá-los. Isso é aceitável porque os dados são fictícios. É uma dívida técnica registrada em "Limitações conhecidas": no Capítulo 11, a tabela recebe `enable row level security` e políticas por papel (professor, estudante, responsável, coordenação), e essa concessão ampla deixa de valer. Mesmo o `proxy.ts` não substitui esse controle, porque a segurança real fica no RLS e nas Server Actions (seção 6.4.8).

### Dados reais (Capítulo 9)

- `src/lib/supabase/client.ts` cria o cliente para Client Components.
- `src/lib/supabase/server.ts` cria o cliente de servidor, que lê os cookies e importa `server-only`.
- `src/types/database.types.ts` é gerado a partir do schema (`npm run types`).
- `listStudents` e `getStudent` mantiveram as assinaturas e agora consultam o Supabase com o cliente de servidor. O `student-mapper.ts` converte a linha do banco (`snake_case`) para o tipo `Student`.
- A listagem e o detalhe viraram Server Components assíncronos. Saíram o `useEffect`, o `useState` e o controle manual de carregamento, que agora ficam com `loading.tsx` e `error.tsx`.
- No detalhe, um id que não existe (ou que não tem formato de UUID) chama `notFound()`.

**Por que a leitura acontece no servidor.** No App Router, todo componente é Server Component por padrão: pode ser `async`, faz `await` direto na consulta e tem acesso a cookies e ao banco (seção 6.4.6). A página já chega ao navegador com o HTML preenchido. Antes, ela chegava vazia, montava, disparava a busca num `useEffect` e só depois desenhava os dados. Isso elimina o estado manual de carregamento e erro: o `loading.tsx` (que usa Suspense) e o `error.tsx` (error boundary) cuidam disso por rota. As funções `listStudents` e `getStudent` mantiveram as assinaturas do mock e só trocaram o corpo (seção 9.4.9), então nenhuma página precisou saber que a fonte mudou.

**Por que dois clientes e `server-only`.** O `@supabase/ssr` oferece dois clientes (seção 9.4.1). O `createBrowserClient` (`client.ts`) roda no navegador, para Client Components. O `createServerClient` (`server.ts`) roda no servidor e lê os cookies com `cookies()`, o que vai permitir identificar o usuário quando a autenticação chegar (Capítulo 10). O `try/catch` no `setAll` existe porque Server Components não podem escrever cookies. O `import "server-only"` faz o build falhar caso um Client Component tente importar o cliente de servidor (seção 9.4.4), o que impede que código de servidor acabe no bundle do navegador.

**Por que o mapper entre banco e domínio.** O banco usa `snake_case` (`birth_date`, `guardian_access_authorized`) e o domínio usa `camelCase` (`birthDate`, `guardianAccessAuthorized`). O tipo gerado (`Database["public"]["Tables"]["students"]["Row"]`) também traz `status` como `string`, e não como `StudentStatus`. O `student-mapper.ts` concentra essa conversão num só lugar, como a função `toRecipe` do livro (seção 9.7.5). Assim, componentes e páginas dependem só do tipo `Student` de `domain.ts`. Se uma coluna for renomeada, só o mapper muda. A conversão de `status` para `StudentStatus` é segura porque o CHECK do banco garante que só existem os três valores.

**Por que validar o formato do id antes de consultar.** A coluna `id` é `UUID`. Se a URL trouxer algo como `/students/abc`, o PostgreSQL rejeita o texto como UUID inválido e a consulta volta com erro. Como `getStudent` lança exceção em caso de erro, o usuário veria a tela do `error.tsx` ("algo deu errado") por causa de um endereço que simplesmente não existe. Validar o formato antes transforma esse caso em `notFound()`, que é a resposta correta (404). Isso também evita uma ida ao banco que já se sabe inútil. Um UUID bem formado que não existe na tabela também leva a `notFound()`, porque a consulta retorna `null`.

### Estilização (Capítulo 5)

- Design tokens em `globals.css`, com `@theme inline` e versões clara e escura.
- Função `cn()` para compor classes sem conflito.
- `Button` e `TextField` com variantes tipadas via CVA.
- Tema claro e escuro com a classe `dark` no `<html>`, preferência salva no navegador e script anti-FOUC no `<head>`.
- Layout responsivo com as variantes `sm:` e `lg:` do Tailwind.

**Paleta e design tokens.** As cores não aparecem soltas nos componentes. Elas são definidas uma única vez em `globals.css`, como custom properties com nomes semânticos (fundo, superfície, borda, texto, texto secundário, cor primária, além das cores dos selos de status), em dois blocos: um para o tema claro e outro para o escuro. O `@theme inline` mapeia essas variáveis para utilitários do Tailwind (seção 5.4.8). O `inline` é essencial: com ele, a classe compila para `var(--fundo)`, que muda com o tema. Sem ele, o valor ficaria fixo e o tema escuro não funcionaria. Assim, os componentes usam as mesmas classes nos dois temas, e uma mudança de cor acontece num só lugar. As cores dos selos de status vêm sempre acompanhadas do texto (Ativo, Inativo, Transferido), para que a informação não dependa só da cor. <!-- COMPLETAR: cor primária escolhida e o motivo (ex.: identidade do IFNMG) -->

**Como o tema funciona.** O tema tem três peças: (1) os dois blocos de custom properties; (2) a classe `dark` no `<html>`, que ativa o bloco escuro; (3) o `@custom-variant dark`, que faz a variante `dark:` do Tailwind responder a essa classe. Seguimos a regra do livro: tokens para o grosso da interface e `dark:` apenas para exceções pontuais (seção 5.4.9). A escolha do usuário fica salva no `localStorage`. Na primeira visita, sem escolha salva, vale a preferência do sistema operacional (`prefers-color-scheme`). O `ThemeToggle` é um Client Component, porque precisa de clique e de acesso ao `localStorage`, e anuncia o tema atual por `aria-label`.

**Script anti-FOUC.** Sem cuidado, o servidor envia o HTML sem a classe `dark`, o navegador desenha a página clara e só depois o JavaScript do React aplica o tema escuro, causando um "flash" claro (FOUC). Para evitar isso, o `layout.tsx` raiz tem um script inline no `<head>` que roda antes de qualquer JavaScript do framework: ele lê o `localStorage` (ou o `prefers-color-scheme`) e aplica a classe imediatamente, antes da primeira pintura (seção 5.4.10). O script fica dentro de `try/catch` para não quebrar a página se o `localStorage` estiver indisponível. Como ele altera o `<html>` antes da hidratação, o `<html>` recebe `suppressHydrationWarning`.

**Por que a classe `dark` em vez de `data-theme`.** O livro usa o atributo `data-theme` com três valores (`light`, `dark`, `system`). O mecanismo que adotamos é o mesmo (um marcador no `<html>` que troca as custom properties), mas, no nosso caso, o documento só precisa conhecer dois estados resolvidos: claro ou escuro. O valor "seguir o sistema" é resolvido pelo script antes de chegar ao HTML. Para dois estados, a presença ou ausência de uma classe é suficiente, e `.dark` é a convenção documentada pelo próprio Tailwind 4 para o `@custom-variant dark (&:where(.dark, .dark *))`, a mesma usada por bibliotecas de componentes do ecossistema. Se no futuro houver mais de dois temas (por exemplo, alto contraste), a troca para `data-theme` exige apenas mudar o seletor dos blocos de variáveis, o `@custom-variant` e o script, sem tocar nos componentes.

**Breakpoints.** O Tailwind é mobile-first: a classe sem prefixo vale para telas pequenas, e `sm:` (a partir de 640 px) e `lg:` (a partir de 1024 px) acrescentam ajustes para telas maiores (seção 5.4.2). Testamos a interface em três larguras de referência: **375 px** (celular, onde vale o estilo base, com uma coluna de cards e cabeçalho empilhado), **768 px** (tablet, onde `sm:` já está ativo e os cards passam a duas colunas) e **1280 px** (desktop, onde `lg:` está ativo, com mais colunas e conteúdo limitado a uma largura máxima para não esticar demais as linhas). Começar pelo celular é coerente com o uso esperado: o professor registra observações em sala, muitas vezes pelo telefone.

**Foco visível.** Todos os elementos interativos (links dos cards, `Button`, `TextField` e `ThemeToggle`) têm indicador de foco com a variante `focus-visible:`, usando `outline` com deslocamento (`outline-offset`) na cor primária. Usamos `focus-visible`, e não `focus`, porque o contorno aparece quando o foco vem do teclado, mas não a cada clique de mouse (seção 5.4.4). Usamos `outline`, e não `border` ou `ring`, porque ele não ocupa espaço no layout nem é cortado por `overflow: hidden` do elemento pai (seção 5.4.3). Em nenhum lugar o contorno padrão é removido sem um substituto, porque isso tornaria a aplicação inutilizável por teclado. O contraste do anel de foco foi conferido nos dois temas.

### Limitações conhecidas

- Dados fictícios, sem autenticação, sem RLS, operações apenas de leitura.
- Os dados do seed ficam visíveis publicamente; o controle de acesso entra com a autenticação e o RLS (Capítulos 10 e 11).
- Apenas a entidade `students` existe no banco; as demais entidades do UML ficam para os próximos marcos.
