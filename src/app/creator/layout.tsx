import { WorkspaceShell } from "@/components/workspace-shell";
export default function CreatorLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <WorkspaceShell role="creator">{children}</WorkspaceShell>;
}
