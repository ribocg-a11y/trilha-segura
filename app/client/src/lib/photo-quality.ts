export type PhotoQuality = {
  ok: boolean;
  label: string;
  detail: string;
};

export async function assessPhotoQuality(file: File): Promise<PhotoQuality> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, label: "Arquivo sem imagem", detail: "Envie uma foto do documento para a leitura." };
  }

  const bitmap = await createImageBitmap(file);
  const width = bitmap.width;
  const height = bitmap.height;
  const canvas = document.createElement("canvas");
  const sample = 80;
  canvas.width = sample;
  canvas.height = sample;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return { ok: false, label: "Não foi possível ler a foto", detail: "Tente novamente com outra imagem." };
  }
  context.drawImage(bitmap, 0, 0, sample, sample);
  const pixels = context.getImageData(0, 0, sample, sample).data;
  const values: number[] = [];
  let total = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    const value = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
    values.push(value);
    total += value;
  }
  const brightness = total / values.length;
  const contrast = Math.sqrt(values.reduce((sum, value) => sum + (value - brightness) ** 2, 0) / values.length);
  bitmap.close();

  if (width < 640 || height < 480) {
    return { ok: false, label: "Foto pequena demais", detail: "Aproxime o documento e fotografe de novo, com o texto legível." };
  }
  if (brightness < 40) {
    return { ok: false, label: "Foto escura", detail: "Melhore a luz e evite sombra sobre o texto." };
  }
  if (contrast < 12) {
    return { ok: false, label: "Foto sem contraste", detail: "O texto não se destaca do fundo. Evite reflexo e fotografe de novo." };
  }
  return { ok: true, label: "Foto utilizável", detail: "A imagem tem tamanho e contraste suficientes para seguir com a identificação." };
}
