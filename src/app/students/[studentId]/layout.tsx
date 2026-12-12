import Link from "next/link";

export default function StudentDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Navegação de retorno">
        <Link
          href="/students"
          className="inline-block text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          ← Voltar para a listagem
        </Link>
      </nav>
      {children}
    </div>
  );
}