import LayoutOne from "@/components/layout/layout-one";
import Home from "@/components/site/Home";

// L'accueil est servi directement sur "/" (plus de redirection vers /home).
export default function RootPage() {
  return (
    <LayoutOne>
      <Home />
    </LayoutOne>
  );
}
