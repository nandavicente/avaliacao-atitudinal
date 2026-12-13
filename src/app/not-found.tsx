import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p>O recurso que você procurou não existe ou foi removido.</p>
      <Link
        href="/students"
        className="rounded-md border px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Voltar para a listagem de estudantes
      </Link>
    </main>
  );
}