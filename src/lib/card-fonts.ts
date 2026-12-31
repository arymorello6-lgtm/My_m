// Prépare les polices à intégrer à l’export : seulement celles que la carte utilise vraiment.
// Sans ce tri, html-to-image télécharge aussi tous les autres alphabets (devanagari, vietnamien…).
const cache = new Map<string, Promise<string>>();

const unquote = (name: string) => name.trim().replace(/^["']|["']$/g, "");

function covers(range: string, codes: number[]) {
  if (!range) return true;
  return range.split(",").some((part) => {
    const [from = "", to] = part.trim().replace(/^u\+/i, "").split("-");
    const min = parseInt(from.replace(/\?/g, "0"), 16);
    const max = parseInt(to ?? from.replace(/\?/g, "F"), 16);
    return codes.some((code) => code >= min && code <= max);
  });
}

function fontFaces(rules: CSSRuleList, base: string): { rule: CSSFontFaceRule; base: string }[] {
  return Array.from(rules).flatMap((rule) => {
    if (rule instanceof CSSFontFaceRule) return [{ rule, base }];
    if (rule instanceof CSSImportRule && rule.styleSheet) {
      return fontFaces(rule.styleSheet.cssRules, rule.styleSheet.href ?? base);
    }
    return "cssRules" in rule ? fontFaces((rule as CSSGroupingRule).cssRules, base) : [];
  });
}

function toDataUrl(url: string) {
  let data = cache.get(url);
  if (!data) {
    data = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Police introuvable : ${url}`);
        return response.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          }),
      );
    cache.set(url, data);
    data.catch(() => cache.delete(url));
  }
  return data;
}

export async function cardFontCss(card: HTMLElement) {
  const families = new Set(
    [card, ...Array.from(card.querySelectorAll<HTMLElement>("*"))].flatMap((element) =>
      getComputedStyle(element).fontFamily.split(",").map(unquote),
    ),
  );
  const text = card.textContent ?? "";
  const codes = Array.from(new Set(Array.from(text + text.toUpperCase(), (c) => c.codePointAt(0)!)));
  const faces = Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return fontFaces(sheet.cssRules, sheet.href ?? document.baseURI);
    } catch {
      return []; // feuille d’un autre site : ses règles sont illisibles
    }
  });
  const used = faces.filter(
    ({ rule }) =>
      families.has(unquote(rule.style.getPropertyValue("font-family"))) &&
      covers(rule.style.getPropertyValue("unicode-range"), codes),
  );
  const css = await Promise.all(
    used.map(async ({ rule, base }) => {
      const sources = Array.from(
        rule.style.getPropertyValue("src").matchAll(/url\(["']?([^"')]+)["']?\)/g),
        (match) => match[1]!,
      );
      const source = sources.find((url) => url.includes(".woff2")) ?? sources[0];
      if (!source) return "";
      const data = await toDataUrl(new URL(source, base).href);
      const value = (name: string) => {
        const found = rule.style.getPropertyValue(name);
        return found ? `${name}:${found};` : "";
      };
      return `@font-face{${["font-family", "font-style", "font-weight", "font-stretch", "unicode-range"]
        .map(value)
        .join("")}src:url(${data});}`;
    }),
  );
  return css.join("\n");
}
