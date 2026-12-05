import { C2BriefProvider } from "@/components/concepts/c2/C2BriefContext";
import { C2Shell } from "@/components/concepts/c2/C2Shell";

export default function Concept2Layout({ children }: { children: React.ReactNode }) {
  return (
    <C2BriefProvider>
      <C2Shell>{children}</C2Shell>
    </C2BriefProvider>
  );
}
