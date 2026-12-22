import CompteShell from "@/components/compte/CompteShell";

export const metadata = { title: "Mon espace client", robots: { index: false } };

export default function CompteLayout({ children }: { children: React.ReactNode }) {
  return <CompteShell>{children}</CompteShell>;
}
