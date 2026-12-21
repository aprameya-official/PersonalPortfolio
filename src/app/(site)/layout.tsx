import LayoutMain from "@/components/layouts/layout-main";
import GlassOptics from "@/components/layouts/layout-main/GlassOptics";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <GlassOptics />
      <LayoutMain>{children}</LayoutMain>
    </>
  );
}
