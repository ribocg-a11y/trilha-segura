import { Link } from "wouter";

type PlaceholderProps = {
  title: string;
  route: string;
  phase: number;
};

export default function Placeholder({ title, route, phase }: PlaceholderProps) {
  return (
    <main className="min-h-screen bg-[#F5F5F2] px-4 py-8 text-[#3C3C3B]">
      <p className="text-sm font-medium text-[#F15A24]">Trilha Segura · estrutura</p>
      <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
      <p className="mt-3 max-w-xl text-base leading-6">
        Esta rota já faz parte do mapa do App. O conteúdo entra na Fase {phase}, sempre com fonte
        e sem inventar data, telefone, responsável ou regra.
      </p>
      <p className="mt-2 text-sm text-[#3C3C3B]/70">Rota: {route}</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center text-sm font-medium text-[#F15A24]">
        Voltar ao início
      </Link>
    </main>
  );
}
