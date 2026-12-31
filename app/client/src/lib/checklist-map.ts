import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  Anchor,
  ArrowUpFromLine,
  Ban,
  Bomb,
  Box,
  Car,
  ClipboardCheck,
  CloudFog,
  Droplets,
  Eye,
  Fan,
  Flame,
  FlaskConical,
  Footprints,
  Gauge,
  HardHat,
  Landmark,
  LifeBuoy,
  Lock,
  MapPinned,
  Megaphone,
  Mountain,
  Package,
  Radio,
  Shield,
  ShieldAlert,
  Signpost,
  Siren,
  Smartphone,
  Truck,
  Unplug,
  Users,
  Waves,
  Wind,
  Zap,
} from "lucide-react";
import { goldenRules } from "./field-guides";
import type { ControlCheckState, ShiftControlRecord, ShiftVerificationRecord } from "./shift-verification";

export const CHECKLIST_MAP_PURPOSE =
  "Esta tela é inteligência de apoio do TST. Não é enviada a ninguém. Observe a tarefa, lembre a norma ou a regra de ouro e vá buscar o que ainda precisa garantir.";

export const CHECKLIST_MAP_HOWTO =
  "O mapa começa incompleto. Toque em um controle ou em uma barreira para o ramo se formar. A cor mostra o que já foi visto e o que ainda falta ver.";

function goldenRuleText(number: number) {
  return goldenRules.find((item) => item.number === number)?.rule ?? "";
}

function firstSentence(text: string) {
  const match = text.match(/^[^.!?]+[.!?]/);
  return (match?.[0] ?? text).trim();
}

function sentenceContaining(text: string, needle: string) {
  const sentence = text
    .split(/(?<=[.!?])\s+/)
    .find((part) => part.toLowerCase().includes(needle.toLowerCase()));
  return (sentence ?? firstSentence(text)).trim();
}

const ACTIVITY_GOLDEN_RULE_SHORT: Record<string, string> = {
  altura: firstSentence(goldenRuleText(1)),
  energias: firstSentence(goldenRuleText(2)),
  confinado: firstSentence(goldenRuleText(3)),
  moveis: firstSentence(goldenRuleText(4)),
  veiculos: firstSentence(goldenRuleText(4)),
  macico: firstSentence(goldenRuleText(6)),
  cargas: firstSentence(goldenRuleText(7)),
  quimicos: firstSentence(goldenRuleText(9)),
  pressurizados: sentenceContaining(goldenRuleText(9), "tanques, cilindros e tubulações"),
  eletricidade: firstSentence(goldenRuleText(11)),
  explosivos: firstSentence(goldenRuleText(11)),
  avalanche: firstSentence(goldenRuleText(12)),
  "explosao-sub": firstSentence(goldenRuleText(12)),
  gaseificacao: firstSentence(goldenRuleText(12)),
};

export function activityGoldenRuleShort(activityId: string) {
  return ACTIVITY_GOLDEN_RULE_SHORT[activityId] ?? "";
}

export type MapBranchTone = "missing" | "seen" | "gap";

export type MapProgress = {
  total: number;
  seen: number;
  missing: number;
  gaps: number;
  tone: MapBranchTone;
  label: string;
};

const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  altura: ArrowUpFromLine,
  confinado: Box,
  cargas: Package,
  energias: Unplug,
  moveis: Truck,
  veiculos: Car,
  explosivos: Bomb,
  eletricidade: Zap,
  quimicos: FlaskConical,
  pressurizados: Gauge,
  macico: Mountain,
  avalanche: Waves,
  "explosao-sub": Flame,
  gaseificacao: Wind,
};

const ACTIVITY_HUES: Record<string, string> = {
  altura: "#C44716",
  confinado: "#0D5662",
  cargas: "#9A6900",
  energias: "#8B2E12",
  moveis: "#3C3C3B",
  veiculos: "#1F4E79",
  explosivos: "#8A1C1C",
  eletricidade: "#B45309",
  quimicos: "#3F6212",
  pressurizados: "#0F5B68",
  macico: "#57534E",
  avalanche: "#1D4E89",
  "explosao-sub": "#9A3412",
  gaseificacao: "#365314",
};

const CONTROL_ICONS: Record<string, LucideIcon> = {
  "altura-analise": ClipboardCheck,
  "altura-sistema": HardHat,
  "altura-ancoragem": Anchor,
  "altura-objetos": ShieldAlert,
  "altura-resgate": LifeBuoy,
  "confinado-pet": ClipboardCheck,
  "confinado-atmosfera": Activity,
  "confinado-vigia": Eye,
  "confinado-isolamento": Lock,
  "confinado-resgate": LifeBuoy,
  "cargas-equipamento": Package,
  "cargas-plano": MapPinned,
  "cargas-isolamento": Ban,
  "cargas-pessoas": Users,
  "cargas-sinal": Megaphone,
  "energias-fontes": Zap,
  "energias-bloqueio": Lock,
  "energias-zero": Unplug,
  "energias-residual": Gauge,
  "moveis-autorizacao": HardHat,
  "moveis-inspecao": ClipboardCheck,
  "moveis-segregacao": Footprints,
  "moveis-cinto": Shield,
  "veiculos-habilitacao": Car,
  "veiculos-cinto": Shield,
  "veiculos-velocidade": Gauge,
  "veiculos-celular": Smartphone,
  "explosivos-blaster": HardHat,
  "explosivos-paiol": Package,
  "explosivos-isolamento": Ban,
  "explosivos-retorno": Signpost,
  "eletricidade-desenergizar": Unplug,
  "eletricidade-bloqueio": Lock,
  "eletricidade-autorizacao": HardHat,
  "eletricidade-isolamento": ShieldAlert,
  "quimicos-identificacao": FlaskConical,
  "quimicos-ficha": ClipboardCheck,
  "quimicos-compatibilidade": Ban,
  "quimicos-contencao": Shield,
  "pressurizados-despressurizar": Gauge,
  "pressurizados-bloqueio": Lock,
  "pressurizados-alivio": Shield,
  "pressurizados-isolamento": Ban,
  "macico-inspecao": Eye,
  "macico-isolamento": Ban,
  "macico-saneamento": Landmark,
  "macico-acesso": Footprints,
  "avalanche-agua": Droplets,
  "avalanche-isolamento": Ban,
  "avalanche-fuga": Signpost,
  "avalanche-comunicacao": Radio,
  "explosao-fontes": Flame,
  "explosao-combate": Shield,
  "explosao-fuga": Signpost,
  "explosao-alarme": Siren,
  "gaseificacao-medicao": Activity,
  "gaseificacao-ventilacao": Fan,
  "gaseificacao-impedimento": Ban,
  "gaseificacao-fuga": CloudFog,
  "nexa-moveis-autorizacao": HardHat,
  "nexa-moveis-inspecao": ClipboardCheck,
  "nexa-moveis-cinto": Shield,
  "nexa-moveis-segregacao": Footprints,
  "nexa-moveis-habilitacao": Car,
};

export function activityIcon(activityId: string): LucideIcon {
  return ACTIVITY_ICONS[activityId] ?? ShieldAlert;
}

export function activityHue(activityId: string): string {
  return ACTIVITY_HUES[activityId] ?? "#3C3C3B";
}

export function controlIcon(controlId: string): LucideIcon {
  return CONTROL_ICONS[controlId] ?? Shield;
}

export function branchTone(state: ControlCheckState): MapBranchTone {
  if (state === "nao_consigo_mostrar") return "gap";
  if (state === "consigo_mostrar") return "seen";
  return "missing";
}

export function branchFormed(state: ControlCheckState) {
  return state !== "nao_verificado";
}

export function mapProgress(controls: Array<Pick<ShiftControlRecord, "state">>): MapProgress {
  const total = controls.length;
  const seen = controls.filter((control) => control.state === "consigo_mostrar").length;
  const gaps = controls.filter((control) => control.state === "nao_consigo_mostrar").length;
  const missing = controls.filter((control) => control.state === "nao_verificado").length;
  if (gaps > 0) {
    return { total, seen, missing, gaps, tone: "gap", label: "Ainda falta garantir" };
  }
  if (total > 0 && missing === 0) {
    return { total, seen, missing, gaps, tone: "seen", label: "Mapa visto neste turno" };
  }
  if (seen > 0) {
    return { total, seen, missing, gaps, tone: "missing", label: "Mapa em formação" };
  }
  return { total, seen, missing, gaps, tone: "missing", label: "Ainda falta ver" };
}

export function activityMapProgress(record: ShiftVerificationRecord | undefined, controlCount: number): MapProgress {
  if (!record) {
    return {
      total: controlCount,
      seen: 0,
      missing: controlCount,
      gaps: 0,
      tone: "missing",
      label: "Ainda falta ver",
    };
  }
  return mapProgress(record.controls);
}

export const MAP_TONE_LABEL: Record<MapBranchTone, string> = {
  missing: "Ainda falta ver",
  seen: "Já visto",
  gap: "Ainda falta garantir",
};

export const GOLDEN_RULE_ICON = AlertTriangle;
