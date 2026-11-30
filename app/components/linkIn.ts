import { isValidElement, type ReactNode } from "react";

// The first link in a caption, if any. Call this on the server (page.tsx), where the caption is
// still plain JSX: once JSX crosses into a client component, React's production serializer may
// replace nested elements with lazy references, so `type === "a"` can no longer be seen there.
export function linkIn(node: ReactNode): string | undefined {
  if (Array.isArray(node)) {
    for (const n of node) {
      const href = linkIn(n);
      if (href) return href;
    }
  } else if (isValidElement<{ href?: string; children?: ReactNode }>(node)) {
    return node.type === "a" ? node.props.href : linkIn(node.props.children);
  }
}
