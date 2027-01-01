import type { CameraCatalogItem } from "./camera-analyze";

export type VirtualCameraEffect = "limpa" | "girada" | "escura" | "suave" | "recorte";

export type VirtualCameraCase = {
  id: string;
  title: string;
  itemId?: string;
  effect: VirtualCameraEffect;
  revisionOverride?: string;
  unknown?: boolean;
  expected: {
    codigo?: string | null;
    purposeIncludes?: string;
    howToUseIncludes?: string;
    versionStatus: "correta" | "diferente" | "nao-lida" | "sem-numero-no-acervo";
    unitStatus: "vazante" | "outra-unidade" | "corporativo" | "nao-lida";
    identified: boolean;
  };
};

export const VIRTUAL_CAMERA_CASES: VirtualCameraCase[] = [
  {
    id: "vz-001-limpa",
    title: "Ficha Vazante limpa, revisão correta",
    itemId: "treino-vz-001",
    effect: "limpa",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "vz-001-girada",
    title: "Ficha Vazante girada",
    itemId: "treino-vz-001",
    effect: "girada",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "vz-001-escura",
    title: "Ficha Vazante com pouca luz",
    itemId: "treino-vz-001",
    effect: "escura",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "vz-001-suave",
    title: "Ficha Vazante levemente suave",
    itemId: "treino-vz-001",
    effect: "suave",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "vz-001-revisao-errada",
    title: "Ficha Vazante com revisão diferente",
    itemId: "treino-vz-001",
    effect: "limpa",
    revisionOverride: "0.9",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "diferente", unitStatus: "vazante", identified: true },
  },
  {
    id: "vz-002-limpa",
    title: "Cartão de uso no campo",
    itemId: "treino-vz-002",
    effect: "limpa",
    expected: { codigo: "TR-VZ-CAM-002-PT", purposeIncludes: "para que o documento serve", howToUseIncludes: "Leia o bloco", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "nx-003-limpa",
    title: "Folha corporativa, não específica de Vazante",
    itemId: "treino-nx-003",
    effect: "limpa",
    expected: { codigo: "TR-NX-CAM-003-PT", purposeIncludes: "corporativo", howToUseIncludes: "Confira", versionStatus: "correta", unitStatus: "corporativo", identified: true },
  },
  {
    id: "ot-004-limpa",
    title: "Folha de outra unidade",
    itemId: "treino-ot-004",
    effect: "limpa",
    expected: { codigo: "TR-OT-CAM-004-PT", purposeIncludes: "não é da unidade Vazante", howToUseIncludes: "Não use", versionStatus: "correta", unitStatus: "outra-unidade", identified: true },
  },
  {
    id: "vz-001-recorte",
    title: "Recorte do cabeçalho da ficha Vazante",
    itemId: "treino-vz-001",
    effect: "recorte",
    expected: { codigo: "TR-VZ-CAM-001-PT", purposeIncludes: "reconhecer", howToUseIncludes: "Fotografe", versionStatus: "correta", unitStatus: "vazante", identified: true },
  },
  {
    id: "desconhecido",
    title: "Bilhete sem código de catálogo",
    effect: "limpa",
    unknown: true,
    expected: { versionStatus: "nao-lida", unitStatus: "nao-lida", identified: false },
  },
];

export function trainingSheetLines(item: CameraCatalogItem, revision = item.revisao) {
  return [
    "DOCUMENTO DE TREINO · NÃO É DOCUMENTO OFICIAL DA NEXA",
    `Código: ${item.codigo}`,
    `Título: ${item.titulo}`,
    `Revisão: ${revision}`,
    `Unidade: ${item.unidade ?? item.escopo}`,
    `Para que serve: ${item.papel}`,
    `Como usar: ${item.comoUsar ?? "Confira o original vigente."}`,
    "O que conferir: código, revisão, unidade e se a foto está legível.",
    "A foto não aprova a atividade e não substitui o original vigente.",
  ];
}

export function unknownSheetLines() {
  return [
    "DOCUMENTO DE TREINO · NÃO É DOCUMENTO OFICIAL DA NEXA",
    "Bilhete avulso de treino",
    "Este papel não traz código, revisão nem unidade.",
    "Serve só para testar quando a câmera ainda não identifica o documento.",
  ];
}

export function drawTrainingSheet(
  canvas: HTMLCanvasElement,
  lines: string[],
  effect: VirtualCameraEffect,
) {
  const width = 1200;
  const height = 1600;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas indisponível para a câmera virtual.");

  context.fillStyle = "#f4f1ea";
  context.fillRect(0, 0, width, height);
  context.save();
  if (effect === "girada") {
    context.translate(width / 2, height / 2);
    context.rotate((4 * Math.PI) / 180);
    context.translate(-width / 2, -height / 2);
  }
  context.fillStyle = "#ffffff";
  context.fillRect(70, 70, width - 140, height - 140);
  context.strokeStyle = "#1f4f4a";
  context.lineWidth = 6;
  context.strokeRect(70, 70, width - 140, height - 140);
  context.fillStyle = "#163f3b";
  context.font = "700 28px Arial, sans-serif";
  let y = wrapText(context, lines[0] ?? "", 110, 150, width - 220, 38) + 28;
  context.fillStyle = "#1d1d1d";
  context.font = "700 30px Arial, sans-serif";
  for (const line of lines.slice(1)) {
    y = wrapText(context, line, 110, y, width - 220, 42) + 22;
  }
  context.restore();

  if (effect === "escura") tint(context, width, height, "rgba(20, 24, 28, 0.28)");
  if (effect === "suave") soften(canvas, context);
  if (effect === "recorte") cropTop(canvas, context, width, height);
}

function wrapText(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth) {
      context.fillText(line, x, cursor);
      line = word;
      cursor += lineHeight;
    } else {
      line = next;
    }
  }
  if (line) context.fillText(line, x, cursor);
  return cursor + lineHeight;
}

function tint(context: CanvasRenderingContext2D, width: number, height: number, color: string) {
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
}

function soften(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  const copyContext = copy.getContext("2d");
  if (!copyContext) return;
  copyContext.drawImage(canvas, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.filter = "blur(1.2px)";
  context.drawImage(copy, 0, 0);
  context.filter = "none";
}

function cropTop(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, width: number, height: number) {
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  const copyContext = copy.getContext("2d");
  if (!copyContext) return;
  copyContext.drawImage(canvas, 0, 0);
  context.fillStyle = "#d9d3c7";
  context.fillRect(0, 0, width, height);
  context.drawImage(copy, 0, 0, width, Math.round(height * 0.62), 40, 80, width - 80, Math.round(height * 0.62));
}
