// 1 200 000 caractères en base64 = environ 900 Ko de photo.
const MAX_BASE64 = 1_200_000;

// Réduit la photo dans le navigateur (1600 px max par défaut, JPEG) ; les métadonnées, dont le GPS, sont retirées.
export async function preparePhoto(file: File, maxSide = 1600) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  // XAMPP limite souvent un envoi à MySQL à 1 Mo : on réduit jusqu'à passer dessous.
  let side = maxSide;
  let quality = 0.82;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Photo illisible.");
  let data = "";
  do {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    data = canvas.toDataURL("image/jpeg", quality).split(",")[1] ?? "";
    if (quality > 0.62) quality -= 0.1;
    else side = Math.round(side * 0.8);
  } while (data.length > MAX_BASE64 && side >= 400);
  bitmap.close();
  return data;
}
