import { redirect } from "next/navigation";

// Redireciona a página inicial para a listagem de estudantes
export default function Home() {
    redirect("/lab/students");
}