/**
 * Reforço compartilhado da busca da Trilha Segura.
 *
 * A planilha guarda só: match, answer, source, reward, uses, time.
 * Não grava o texto da pergunta nem a forma normalizada.
 * Não usa token do repositório nem segredo no JavaScript publicado.
 *
 * Script Properties:
 *   SPREADSHEET_ID  — id da planilha (não vai para o site)
 *
 * Publicar como aplicativo da Web:
 *   Executar como: eu
 *   Quem tem acesso: qualquer pessoa
 */

var HEADERS = ["match", "answer", "source", "reward", "uses", "time"];
var SPREADSHEET_ID = "1LNu5_0QEx1pM6fa3ZBIgcyfMThW7x5dQs990-fz0Hig";
var ACERVO_INDEX_URL = "https://ribocg-a11y.github.io/trilha-segura/acervo-index.json";
var BLOCKED = ["MC-SUS-SSO-007-PT"];
var MAX_ROWS = 400;

function doGet(e) {
  try {
    var action = e && e.parameter ? String(e.parameter.action || "shared") : "shared";
    if (action === "sim") {
      return jsonOut(applySim_(e.parameter || {}));
    }
    return jsonOut(readShared_());
  } catch (error) {
    return jsonOut({ error: String(error && error.message ? error.message : error) }, 400);
  }
}

function doPost(e) {
  try {
    var payload = parseBody_(e);
    if (payload.value && payload.value !== "sim") {
      throw new Error("Só o Sim entra na planilha.");
    }
    return jsonOut(applySim_(payload));
  } catch (error) {
    return jsonOut({ error: String(error && error.message ? error.message : error) }, 400);
  }
}

function parseBody_(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }
  return (e && e.parameter) || {};
}

function applySim_(input) {
  var match = String(input.match || "").trim().toLowerCase();
  var answer = String(input.answer || "").trim();
  var source = String(input.source || "").trim();
  if (!/^[0-9a-f]{8}$/.test(match)) {
    throw new Error("Reforço recusado: match inválido.");
  }
  if (!answer || !source) {
    throw new Error("Reforço recusado: a resposta precisa vir do acervo.");
  }
  if (input.query || input.normalized) {
    // Receber o texto não autoriza gravá-lo. A planilha ignora esses campos.
  }
  if (!reinforcementAllowed_(answer, source)) {
    throw new Error("Reforço recusado: a resposta precisa vir do acervo.");
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = reforcoSheet_();
    var values = sheet.getDataRange().getValues();
    var now = new Date().toISOString();
    var updated = false;
    for (var i = 1; i < values.length; i += 1) {
      var row = values[i];
      if (String(row[0]) === match && String(row[1]) === answer) {
        var reward = Number(row[3] || 0) + 2;
        var uses = Number(row[4] || 0) + 1;
        sheet.getRange(i + 1, 1, 1, 6).setValues([[match, answer, source, reward, uses, now]]);
        updated = true;
        break;
      }
    }
    if (!updated) {
      if (values.length > MAX_ROWS) {
        throw new Error("A planilha de reforço está cheia.");
      }
      sheet.appendRow([match, answer, source, 2, 1, now]);
    }
    SpreadsheetApp.flush();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function readShared_() {
  var sheet = reforcoSheet_();
  var values = sheet.getDataRange().getValues();
  var memories = [];
  var boosts = [];
  for (var i = 1; i < values.length; i += 1) {
    var row = values[i];
    var match = String(row[0] || "").trim();
    var answer = String(row[1] || "").trim();
    var source = String(row[2] || "").trim();
    var reward = Number(row[3] || 0);
    var uses = Number(row[4] || 0);
    var time = String(row[5] || "");
    if (!match || !answer || !source) continue;
    memories.push({
      match: match,
      answer: answer,
      source: source,
      reward: reward,
      uses: uses,
      updatedAt: time,
    });
    boosts.push({ match: match, source: source, reward: reward });
  }
  var useful = memories.filter(function (item) { return item.reward > 0; }).length;
  var feedbacks = memories.reduce(function (total, item) { return total + item.uses; }, 0);
  return {
    memories: memories,
    boosts: boosts,
    gaps: [],
    aliases: [],
    useful: useful,
    feedbacks: feedbacks,
  };
}

function reforcoSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID") || SPREADSHEET_ID;
  var book = SpreadsheetApp.openById(id);
  var sheet = book.getSheetByName("reforço") || book.getSheetByName("reforco") || book.getSheets()[0];
  if (sheet.getName() !== "reforço") {
    sheet.setName("reforço");
  }
  var first = sheet.getRange(1, 1, 1, 6).getValues()[0];
  var empty = first.every(function (cell) { return String(cell || "") === ""; });
  if (empty) {
    sheet.getRange(1, 1, 1, 6).setValues([HEADERS]);
  } else {
    for (var i = 0; i < HEADERS.length; i += 1) {
      if (String(first[i]) !== HEADERS[i]) {
        throw new Error("A planilha deve ter só as colunas match, answer, source, reward, uses, time.");
      }
    }
  }
  return sheet;
}

function reinforcementAllowed_(answer, source) {
  var corpus = loadCorpus_();
  var code = sourceCode_(source, corpus.codes);
  if (!code) return false;
  var text = corpus.texts[code] || "";
  if (!text) return false;
  var words = normalize_(answer).split(" ").filter(function (word) { return word.length >= 4; });
  if (words.length < 2) return false;
  var hit = 0;
  for (var i = 0; i < words.length; i += 1) {
    if (text.indexOf(words[i]) !== -1) hit += 1;
  }
  return hit / words.length >= 0.6;
}

function sourceCode_(source, codes) {
  if (!source) return "";
  for (var b = 0; b < BLOCKED.length; b += 1) {
    if (source.indexOf(BLOCKED[b]) !== -1) return "";
  }
  for (var i = 0; i < codes.length; i += 1) {
    if (source.indexOf(codes[i]) !== -1) return codes[i];
  }
  return "";
}

function loadCorpus_() {
  var response = UrlFetchApp.fetch(ACERVO_INDEX_URL, { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) {
    throw new Error("Não foi possível ler o acervo publicado.");
  }
  var index = JSON.parse(response.getContentText());
  var texts = {};
  var codes = [];
  var pages = index.pages || [];
  for (var i = 0; i < pages.length; i += 1) {
    var code = String(pages[i].codigo || "");
    if (!code || code.indexOf(" ") !== -1) continue;
    if (!texts[code]) {
      texts[code] = "";
      codes.push(code);
    }
    texts[code] = (texts[code] + " " + normalize_(pages[i].texto || "")).trim();
  }
  codes.sort(function (a, b) { return b.length - a.length; });
  return { codes: codes, texts: texts };
}

function normalize_(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function jsonOut(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
