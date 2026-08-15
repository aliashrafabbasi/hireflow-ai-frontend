import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mb-3 last:mb-0 leading-relaxed [&:not(:first-child)]:mt-0">{children}</p>
  ),
  strong: ({ children }) => <strong className="font-semibold text-text">{children}</strong>,
  em: ({ children }) => <em className="text-muted not-italic">{children}</em>,
  h1: ({ children }) => (
    <h3 className="mb-2 mt-4 first:mt-0 text-base font-semibold text-text">{children}</h3>
  ),
  h2: ({ children }) => (
    <h3 className="mb-2 mt-4 first:mt-0 text-base font-semibold text-text">{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className="mb-2 mt-3 first:mt-0 text-sm font-semibold text-accent">{children}</h4>
  ),
  ul: ({ children }) => <ul className="my-3 list-disc space-y-2 pl-5 marker:text-accent">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-accent">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-accent/40 pl-4 text-muted">{children}</blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[0.85em] dark:bg-white/[0.08]">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl border border-line bg-black/[0.04] p-3 text-xs dark:bg-white/[0.04]">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-4 border-line" />,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
    >
      {children}
    </a>
  ),
};

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
      {content}
    </ReactMarkdown>
  );
}
