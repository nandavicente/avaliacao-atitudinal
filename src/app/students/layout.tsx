export default function StudentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <header className="mb-6 border-b pb-4">
        <h1 className="text-2xl font-bold">Estudantes</h1>
      </header>
      <main>{children}</main>
    </div>
  );
}