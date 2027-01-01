import { assetUrl } from "./asset-url";
import type { CameraCatalogItem, CameraModel } from "./camera-analyze";

export async function loadCameraModel() {
  const response = await fetch(assetUrl("/camera-model.json"));
  if (!response.ok) return { aliases: {}, replacements: [] } satisfies CameraModel;
  return await response.json() as CameraModel;
}

export async function loadCameraTrainCatalog() {
  const response = await fetch(assetUrl("/camera-train-catalog.json"));
  if (!response.ok) return [] as CameraCatalogItem[];
  const data = await response.json() as { itens: CameraCatalogItem[] };
  return data.itens;
}
