const PIXEL_RATIO = 4;

// Dans l'application Android, les téléchargements passent par ce pont.
type AndroidSaver = { save(name: string, mime: string, base64: string): void };
const androidSaver = () => (window as Window & { MyMAndroid?: AndroidSaver }).MyMAndroid;
const base64Of = (dataUri: string) => dataUri.slice(dataUri.indexOf(",") + 1);

// Photographie l'aperçu tel que le navigateur le dessine, sans son inclinaison ni son ombre.
async function renderCard(card: HTMLElement) {
  const { toPng } = await import("html-to-image");
  await document.fonts.ready;
  await Promise.all(Array.from(card.querySelectorAll("img"), (img) => img.decode()));
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  const image = await toPng(card, {
    width,
    height,
    pixelRatio: PIXEL_RATIO,
    // Sans cela, deux photos d'une même carte (seul le ?v= change) seraient confondues.
    includeQueryParams: true,
    style: { transform: "none", boxShadow: "none", margin: "0" },
  });
  return { image, width, height };
}

export async function downloadCardImage(card: HTMLElement, fileName = "carte-de-voeux.png") {
  const { image } = await renderCard(card);
  const android = androidSaver();
  if (android) return android.save(fileName, "image/png", base64Of(image));
  const link = document.createElement("a");
  link.href = image;
  link.download = fileName;
  link.click();
}

export async function downloadCardPdf(card: HTMLElement, fileName = "carte-de-voeux.pdf") {
  const [{ image, width, height }, { jsPDF }] = await Promise.all([
    renderCard(card),
    import("jspdf"),
  ]);
  const pdf = new jsPDF({
    unit: "px",
    format: [width, height],
    orientation: width > height ? "landscape" : "portrait",
    hotfixes: ["px_scaling"],
    compress: true,
  });
  pdf.addImage(image, "PNG", 0, 0, width, height, undefined, "FAST");
  const android = androidSaver();
  if (android) {
    return android.save(fileName, "application/pdf", base64Of(pdf.output("datauristring")));
  }
  pdf.save(fileName);
}
