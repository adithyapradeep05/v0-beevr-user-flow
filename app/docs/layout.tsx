import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation - Beevr",
  description: "Developer documentation for connecting CLI tools and coding agents to Beevr workspaces",
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
