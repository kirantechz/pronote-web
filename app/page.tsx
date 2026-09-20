import Link from "next/link";
import NotesPage from "./notes/page";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4 text-center text-white">
      <NotesPage/>
    </main>
  );
}
