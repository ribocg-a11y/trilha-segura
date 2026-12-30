export type EmergencyAction = {
  id: string;
  label: string;
  detail: string;
  value: string;
  href?: string;
  copyValue: string;
};

export const emergencyActions: EmergencyAction[] = [
  {
    id: "ramal",
    label: "Ramal 9191",
    detail: "Telefone fixo interno da unidade",
    value: "9191",
    href: "tel:9191",
    copyValue: "9191",
  },
  {
    id: "portaria",
    label: "Portaria",
    detail: "Fixo interno e externo",
    value: "(34) 3813-9191",
    href: "tel:+553438139191",
    copyValue: "3438139191",
  },
  {
    id: "radio",
    label: "Rádio Canal 02",
    detail: "Faixa 2 · superfície e subsolo",
    value: "Canal 02",
    copyValue: "Canal 02",
  },
];

export const emergencyTriggers = [
  "Acidentes com eletricidade",
  "Vazamento de produtos químicos",
  "Acidente com vítima",
  "Incêndio",
  "Queda de altura",
  "Colisão de veículos",
];

export const emergencyReportItems = [
  "Seu nome e o local exato, com pontos de referência e o acesso mais rápido",
  "O tipo de ocorrência: o que aconteceu",
  "Número de vítimas e as condições delas: consciente, inconsciente, ferimentos",
  "Os riscos existentes no local",
];

export const sirenTones = [
  {
    tones: "1 toque",
    duration: "10 segundos",
    meaning: "Liberação da área e retorno aos postos de trabalho, ou teste da sirene.",
    action: "O toque de liberação só ocorre depois de uma evacuação geral da superfície.",
  },
  {
    tones: "2 toques",
    duration: "10 segundos cada",
    meaning: "Convocação das brigadas.",
    action: "Mantenha a calma e permaneça no posto. Os brigadistas se mobilizam.",
  },
  {
    tones: "3 toques",
    duration: "10 segundos cada",
    meaning: "Evacuação geral da superfície.",
    action: "Desligue o equipamento quando possível e vá ao ponto de encontro mais próximo.",
  },
];

export const emergencySources = [
  "PAE MU-VZ-HSM-SST-001-PT · rev. 6.0 · p. 29–36 e 39",
  "Guia de Bolso SSMA · p. 4–5",
  "APR DD-VZ-HSM-SST-133-PT · rádio faixa 2 e (34) 3813-9191",
  "Cartazes de emergência da Unidade Vazante",
];
