import "server-only";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/** Markdown em HTML seguro. Caminho relativo abre o arquivo no leitor da skill. */
export function renderMarkdown(md: string, assetBase: string): string {
  const html = marked.parse(md, { gfm: true, breaks: false, async: false }) as string;
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2", "details", "summary", "picture", "source", "kbd", "sup", "sub", "del", "input"]),
    allowedAttributes: {
      a: ["href", "title", "name", "id", "rel"], img: ["src", "alt", "title", "width", "height", "align"], source: ["srcset", "media"],
      code: ["class"], th: ["align"], td: ["align"], p: ["align"], div: ["align"], h1: ["align", "id"], h2: ["id"], h3: ["id"],
      input: ["type", "checked", "disabled"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      h1: "h2",
      a: (tag, attribs) => {
        const h = attribs.href ?? "", interno = h && !/^([a-z]+:|\/\/|#)/i.test(h);
        return { tagName: "a", attribs: { ...attribs, ...(interno ? { href: `${assetBase}${encodeURIComponent(h.replace(/^\.?\//, "").split("#")[0])}#arquivo` } : { rel: "noopener nofollow" }) } };
      },
      // imagem de dentro do pacote não tem endereço próprio: fica só o texto dela
      img: (tag, attribs) => /^https:\/\//.test(attribs.src ?? "") || !attribs.alt ? { tagName: "span", attribs: {} } : { tagName: "span", attribs: {}, text: `[imagem: ${attribs.alt}]` },
      input: (tag, attribs) => ({ tagName: "input", attribs: { type: "checkbox", disabled: "", ...(attribs.checked !== undefined ? { checked: "" } : {}) } }),
    },
  });
}
