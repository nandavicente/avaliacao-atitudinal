"use client";

export default function StudentsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 py-8">
      <h2 className="text-xl font-semibold">
        Algo deu errado ao carregar os estudantes
      </h2>
      <p className="text-sm">{error.message}</p>
      <button
        type="button"
        onClick={() => reset()}
        className="cursor-pointer rounded-md border px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Tentar novamente
      </button>
    </div>
  );
}