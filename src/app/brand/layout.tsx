import { WorkspaceShell } from "@/components/workspace-shell";
export default function BrandLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <WorkspaceShell role="brand">{children}</WorkspaceShell>;
}
