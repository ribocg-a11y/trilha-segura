import { describe, expect, it } from "vitest";
import catalog from "../../public/camera-train-catalog.json";
import {
  analyzeCameraDocument,
  catalogItemFromOfficial,
  findCameraCatalogItem,
  scoreCameraAnalysis,
  type CameraCatalogItem,
} from "./camera-analyze";
import { officialDocuments } from "./pilot-data";

const items = catalog.itens as CameraCatalogItem[];

const vazanteSheet = `
DOCUMENTO DE TREINO NAO E DOCUMENTO OFICIAL DA NEXA
Codigo TR-VZ-CAM-001-PT
Titulo Ficha de treino identificacao de documento
Revisao 1.0
Unidade Vazante
Para que serve Treinar a camera a reconhecer codigo titulo revisao e unidade
Como usar Fotografe a ficha inteira com o cabecalho visivel
`;

describe("camera analysis", () => {
  it("answers the five questions on a Vazante training sheet", () => {
    const analysis = analyzeCameraDocument({ ocrText: vazanteSheet, catalog: items });
    expect(analysis.code).toBe("TR-VZ-CAM-001-PT");
    expect(analysis.purpose).toMatch(/reconhecer código/i);
    expect(analysis.howToUse).toMatch(/Fotografe a ficha/i);
    expect(analysis.purpose).toMatch(/documento sintético de treino/i);
    expect(analysis.versionStatus).toBe("correta");
    expect(analysis.unitStatus).toBe("vazante");
    expect(analysis.trainingDocument).toBe(true);
    expect(scoreCameraAnalysis(analysis, {
      codigo: "TR-VZ-CAM-001-PT",
      purposeIncludes: "reconhecer",
      howToUseIncludes: "fotografe",
      versionStatus: "correta",
      unitStatus: "vazante",
      identified: true,
    }).ok).toBe(true);
  });

  it("recovers a noisy OCR code and flags a wrong revision", () => {
    const noisy = "Codigo TR VZ CAM OO1 PT Titulo Ficha de treino identificacao Revisao 0.9 Unidade Vazante Para que serve reconhecer codigo Como usar fotografe a ficha";
    const analysis = analyzeCameraDocument({
      ocrText: noisy,
      catalog: items,
      model: { aliases: { "TR-VZ-CAM-001-PT": ["TR VZ CAM OO1 PT"] } },
    });
    expect(analysis.code).toBe("TR-VZ-CAM-001-PT");
    expect(analysis.versionStatus).toBe("diferente");
    expect(analysis.unitStatus).toBe("vazante");
  });

  it("says a corporate sheet and another unit are not Vazante", () => {
    const corporate = analyzeCameraDocument({
      ocrText: "TR-NX-CAM-003-PT Folha de treino corporativa Revisao 1.1 Unidade Nexa corporativo Para que serve distinguir documento corporativo Como usar confira se o documento e da unidade",
      catalog: items,
    });
    const other = analyzeCameraDocument({
      ocrText: "TR-OT-CAM-004-PT Folha de treino de outra unidade Revisao 3.0 Unidade Unidade Norte Para que serve reconhecer um documento que nao e da unidade Vazante Como usar nao use este treino",
      catalog: items,
    });
    expect(corporate.unitStatus).toBe("corporativo");
    expect(other.unitStatus).toBe("outra-unidade");
    expect(corporate.versionStatus).toBe("correta");
    expect(other.versionStatus).toBe("correta");
  });

  it("does not invent identity, purpose, or Vazante for an unknown sheet", () => {
    const analysis = analyzeCameraDocument({
      ocrText: "Bilhete avulso de treino sem codigo e sem unidade",
      catalog: items,
    });
    expect(analysis.matched).toBe(false);
    expect(analysis.purpose).toMatch(/ainda não permite dizer/i);
    expect(analysis.unitStatus).toBe("nao-lida");
    expect(scoreCameraAnalysis(analysis, {
      versionStatus: "nao-lida",
      unitStatus: "nao-lida",
      identified: false,
    }).ok).toBe(true);
    expect(analysis.cannotAssert.join(" ")).toMatch(/não aprova a atividade/);
    expect(findCameraCatalogItem(items, "PG-SUS-FAKE-999-PT")).toBeNull();
  });

  it("recognizes the published APR aliases without treating the photo as approval", () => {
    const analysis = analyzeCameraDocument({
      ocrText: "APR - ANÁLISE PRELIMINAR DE RISCO DD-VZ-HSM-SST-155-PT Unidade Vazante",
      catalog: officialDocuments.map(catalogItemFromOfficial),
    });
    expect(analysis.code).toBe("DD-VZ-HSM-SST-133-PT");
    expect(analysis.purpose).toMatch(/análise preliminar de risco/i);
    expect(analysis.howToUse).toMatch(/não aprova a atividade/i);
    expect(analysis.unitStatus).toBe("vazante");
    expect(analysis.versionStatus).toBe("sem-numero-no-acervo");
    expect(analysis.cannotAssert.join(" ")).toMatch(/não aprova a atividade/);
  });
});
