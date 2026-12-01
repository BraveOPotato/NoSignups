import type { ReactNode } from "react";

// Escapes, [links](url), **bold**, _italics_ and `code`.
const INLINE =
  /\\([^\w\s])|\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)\)|\*\*((?:\\.|[^\\])+?)\*\*|_((?:\\.|[^\\_])+)_|`([^`]+)`/g;

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(INLINE)) {
    const [whole, escaped, label, href, bold, italic, code] = match;
    const key = match.index;

    if (match.index > last) nodes.push(text.slice(last, match.index));

    if (escaped) nodes.push(escaped);
    else if (label !== undefined)
      // Only web links: the file is fetched at runtime, so never trust a scheme.
      nodes.push(
        /^https?:\/\//i.test(href) ? (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            {renderInline(label)}
          </a>
        ) : (
          renderInline(label)
        ),
      );
    else if (bold) nodes.push(<strong key={key}>{renderInline(bold)}</strong>);
    else if (italic) nodes.push(<em key={key}>{renderInline(italic)}</em>);
    else nodes.push(<code key={key}>{code}</code>);

    last = match.index + whole.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

// Renders the slice of Markdown CHANGELOG.md is written in (headings, bullet
// lists, paragraphs) as React elements, so nothing in the file is ever
// injected as HTML. Headings drop one level, since the page owns the <h1>.
export function renderMarkdown(markdown: string): ReactNode[] {
  const blocks: ReactNode[] = [];
  let items: ReactNode[] = [];
  let paragraph: string[] = [];

  function flush() {
    if (items.length) blocks.push(<ul key={blocks.length}>{items}</ul>);
    if (paragraph.length)
      blocks.push(<p key={blocks.length}>{renderInline(paragraph.join(" "))}</p>);
    items = [];
    paragraph = [];
  }

  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^(#{1,5})\s+(.*)$/);
    const item = line.match(/^\s*[-*]\s+(.*)$/);

    if (item) {
      if (paragraph.length) flush();
      items.push(<li key={items.length}>{renderInline(item[1])}</li>);
    } else if (heading) {
      flush();
      const Tag = `h${heading[1].length + 1}` as "h2" | "h3" | "h4" | "h5" | "h6";
      blocks.push(<Tag key={blocks.length}>{renderInline(heading[2])}</Tag>);
    } else if (line.trim()) {
      if (items.length) flush();
      paragraph.push(line.trim());
    } else flush();
  }

  flush();
  return blocks;
}
