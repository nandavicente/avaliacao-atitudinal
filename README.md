

Etapa 3:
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
etapa 4:
Componente StudentCard

O componente StudentCard foi desenvolvido para apresentar o nome, a matrícula e o status de cada estudante. Optamos por receber os dados através de props tipadas, permitindo reutilizar o componente sem que ele precise conhecer a origem dessas informações.

Utilizamos tags semânticas, como article, header, dl, dt e dd, juntamente com o atributo aria-label, para melhorar a organização e a acessibilidade do conteúdo.

Os status foram traduzidos para português apenas na apresentação, mantendo os valores originais definidos no domínio. Também utilizamos cores diferentes para facilitar a identificação de cada situação, sem depender exclusivamente das cores.

Para a estilização, escolhemos CSS Modules, evitando conflitos com outras folhas de estilo do projeto. Mantivemos a identidade visual do protótipo anterior e utilizamos media queries para adaptar os cartões a telas menores.

O componente não realiza consultas nem gerencia estados, pois decidimos manter essas responsabilidades na página que o utiliza, deixando o StudentCard responsável apenas pela apresentação dos dados.
