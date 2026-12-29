type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
};

type SpeechWindow = Window & {
  webkitSpeechRecognition?: new () => RecognitionLike;
  SpeechRecognition?: new () => RecognitionLike;
};

export function canUseVoice() {
  const speechWindow = window as SpeechWindow;
  return Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition);
}

export function listenOnce(onText: (text: string) => void, onError: (message: string) => void) {
  const speechWindow = window as SpeechWindow;
  const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  if (!Recognition) {
    onError("Este navegador não oferece ditado por voz.");
    return;
  }
  const recognition = new Recognition();
  recognition.lang = "pt-BR";
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const text = event.results[0]?.[0]?.transcript?.trim();
    if (text) onText(text);
  };
  recognition.onerror = () => onError("Não consegui ouvir a pergunta. Tente de novo ou digite.");
  recognition.start();
}
