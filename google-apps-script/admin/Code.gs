/**
 * Gestão compartilhada da Trilha Segura.
 *
 * A senha do ADM fica só nas propriedades do script, em hash.
 * O site publicado lê apenas a URL pública deste aplicativo.
 *
 * Script Properties:
 *   SPREADSHEET_ID
 *   ADMIN_LOGIN
 *   ADMIN_PASSWORD  — usada uma vez no setup e depois apagada
 *
 * Publicar como aplicativo da Web:
 *   Executar como: eu
 *   Quem tem acesso: qualquer pessoa
 */

var DEFAULT_SPREADSHEET_ID = "1_iqh2Epjy4RN5Twy6WVKyBZfJDV3EYPRYFRO-V4K3Kk";
var SESSION_HOURS = 8;

function doGet(e) {
  try {
    setup_();
    var params = (e && e.parameter) || {};
    var action = String(params.action || "health");
    if (action === "health") return jsonOut_({ ok: true });
    if (action === "blocked") return jsonOut_(blocked_(params));
    if (action === "dashboard") return jsonOut_(dashboard_(params));
    if (action === "frontSummary") return jsonOut_(frontSummary_());
    if (action === "frontMap") return jsonOut_(frontMap_(params));
    if (action === "locationMap") return jsonOut_(locationMap_(params));
    throw new Error("Ação desconhecida.");
  } catch (error) {
    return jsonOut_({ error: String(error && error.message ? error.message : error) });
  }
}

function doPost(e) {
  try {
    setup_();
    var payload = parseBody_(e);
    var action = String(payload.action || "");
    if (action === "access") return jsonOut_(recordAccess_(payload));
    if (action === "search") return jsonOut_(recordSearch_(payload));
    if (action === "help") return jsonOut_(recordHelp_(payload));
    if (action === "login") return jsonOut_(login_(payload));
    if (action === "logout") return jsonOut_(logout_(payload));
    if (action === "block") return jsonOut_(block_(payload));
    if (action === "unblock") return jsonOut_(unblock_(payload));
    if (action === "createAdmin") return jsonOut_(createAdmin_(payload));
    if (action === "replyHelp") return jsonOut_(replyHelp_(payload));
    if (action === "checkin") return jsonOut_(recordCheckin_(payload));
    if (action === "location") return jsonOut_(recordLocation_(payload));
    throw new Error("Ação desconhecida.");
  } catch (error) {
    return jsonOut_({ error: String(error && error.message ? error.message : error) });
  }
}

function setup() {
  setup_();
}

function setup_() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SPREADSHEET_ID")) {
    props.setProperty("SPREADSHEET_ID", DEFAULT_SPREADSHEET_ID);
  }
  if (!props.getProperty("ADMIN_LOGIN")) {
    props.setProperty("ADMIN_LOGIN", "jrnunes");
  }
  ensureSheets_();
  var password = props.getProperty("ADMIN_PASSWORD");
  if (password) {
    var login = String(props.getProperty("ADMIN_LOGIN") || "jrnunes").toLowerCase();
    var salt = Utilities.getUuid();
    upsertAdmin_(login, hashPassword_(password, salt), salt, true);
    props.deleteProperty("ADMIN_PASSWORD");
  }
}

function parseBody_(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }
  return (e && e.parameter) || {};
}

function jsonOut_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function spreadsheet_() {
  var id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID") || DEFAULT_SPREADSHEET_ID;
  return SpreadsheetApp.openById(id);
}

function sheet_(name, headers) {
  var book = spreadsheet_();
  var sheet = book.getSheetByName(name);
  if (!sheet) sheet = book.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function ensureSheets_() {
  sheet_("acessos", ["nome", "matricula", "empresa", "data", "aparelho", "id"]);
  sheet_("bloqueios", ["nome", "matricula", "motivo", "data", "ativo"]);
  sheet_("admins", ["login", "hash", "salt", "ativo", "data"]);
  sheet_("buscas", ["texto", "empresa", "data"]);
  sheet_("ajudas", ["id", "email", "pergunta", "status", "resposta", "data", "nome", "matricula"]);
  sheet_("checkins", checkinHeaders_());
  ensureCheckinLetter_();
  sheet_("localizacoes", ["id", "nome", "matricula", "empresa", "aparelho", "status", "latitude", "longitude", "precisao", "caminho", "data"]);
}

function checkinHeaders_() {
  return ["id", "nome", "matricula", "empresa", "papel", "area", "atividade", "atividadeNome", "risco", "tst", "latitude", "longitude", "precisao", "turno", "dataTurno", "ativo", "data", "letra"];
}

function ensureCheckinLetter_() {
  var sheet = sheet_("checkins", checkinHeaders_());
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  if (headers.indexOf("letra") === -1) sheet.getRange(1, lastCol + 1).setValue("letra");
}

function readCheckins_() {
  var sheet = sheet_("checkins", checkinHeaders_());
  var headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(String);
  var letterIndex = headers.indexOf("letra");
  return rows_(sheet).map(function (row) {
    var letter = letterIndex >= 0 ? String(row[letterIndex] || "").toUpperCase() : "";
    return {
      id: String(row[0] || ""),
      name: String(row[1] || ""),
      registration: registration_(row[2]),
      company: String(row[3] || ""),
      role: String(row[4] || "colaborador"),
      areaId: String(row[5] || ""),
      activityId: String(row[6] || ""),
      activityName: String(row[7] || ""),
      risk: String(row[8] || "rotina"),
      tstAccompanying: String(row[9] || "nao_sei"),
      latitude: row[10] === "" || row[10] === null ? undefined : Number(row[10]),
      longitude: row[11] === "" || row[11] === null ? undefined : Number(row[11]),
      accuracyMeters: row[12] === "" || row[12] === null ? undefined : Number(row[12]),
      shift: String(row[13] || ""),
      date: String(row[14] || ""),
      active: String(row[15]) !== "nao",
      updatedAt: String(row[16] || ""),
      shiftLetter: letter === "A" || letter === "B" || letter === "C" || letter === "D" || letter === "E" ? letter : undefined,
    };
  }).filter(function (item) {
    return item.id && item.registration && item.areaId && item.activityId && item.date && item.shift && item.updatedAt;
  });
}

function latestCheckins_(items) {
  var latest = {};
  items.forEach(function (item) {
    var current = latest[item.registration];
    if (!current || String(current.updatedAt) < String(item.updatedAt)) latest[item.registration] = item;
  });
  return Object.keys(latest).map(function (key) { return latest[key]; });
}

function publicCheckin_(item, index) {
  return {
    id: item.id,
    name: "Pessoa na área",
    registration: "AREA-" + String(index + 1),
    company: item.company,
    role: item.role,
    areaId: item.areaId,
    activityId: item.activityId,
    activityName: item.activityName,
    risk: item.risk,
    tstAccompanying: item.tstAccompanying,
    shift: item.shift,
    shiftLetter: item.shiftLetter,
    date: item.date,
    active: item.active,
    updatedAt: item.updatedAt,
  };
}

function frontSummary_() {
  var items = latestCheckins_(readCheckins_()).filter(function (item) { return item.active; });
  return { items: items.map(publicCheckin_) };
}

function frontMap_(input) {
  requireAdmin_(input);
  return { items: latestCheckins_(readCheckins_()) };
}

function recordCheckin_(input) {
  var name = String(input.name || "").trim();
  var registration = registration_(input.registration);
  var company = String(input.company || "").trim();
  var areaId = String(input.areaId || "").trim();
  var activityId = String(input.activityId || "").trim();
  var shiftLetter = String(input.shiftLetter || "").trim().toUpperCase();
  if (!name || !registration || !company || !areaId || !activityId) {
    throw new Error("Check-in incompleto.");
  }
  if (input.active !== false && shiftLetter !== "A" && shiftLetter !== "B" && shiftLetter !== "C" && shiftLetter !== "D" && shiftLetter !== "E") {
    throw new Error("Informe a letra do turno.");
  }
  var block = blocked_({ name: name, registration: registration });
  if (block.blocked) throw new Error("Acesso bloqueado.");
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet_("checkins", checkinHeaders_()).appendRow([
      String(input.id || Utilities.getUuid()),
      name,
      registration,
      company,
      String(input.role || "colaborador"),
      areaId,
      activityId,
      String(input.activityName || ""),
      String(input.risk || "rotina"),
      String(input.tstAccompanying || "nao_sei"),
      typeof input.latitude === "number" ? input.latitude : "",
      typeof input.longitude === "number" ? input.longitude : "",
      typeof input.accuracyMeters === "number" ? input.accuracyMeters : "",
      String(input.shift || ""),
      String(input.date || ""),
      input.active === false ? "nao" : "sim",
      String(input.updatedAt || now_()),
      shiftLetter,
    ]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function rows_(sheet) {
  var values = sheet.getDataRange().getValues();
  return values.length > 1 ? values.slice(1) : [];
}

function fold_(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function registration_(value) {
  return String(value || "").replace(/\s+/g, "").trim().toUpperCase();
}

function now_() {
  return new Date().toISOString();
}

function hashPassword_(password, salt) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + ":" + String(password),
    Utilities.Charset.UTF_8
  );
  return raw.map(function (byte) {
    var value = (byte < 0 ? byte + 256 : byte).toString(16);
    return value.length === 1 ? "0" + value : value;
  }).join("");
}

function blocked_(input) {
  var name = fold_(input.name);
  var registration = registration_(input.registration);
  var match = rows_(sheet_("bloqueios", ["nome", "matricula", "motivo", "data", "ativo"])).find(function (row) {
    return fold_(row[0]) === name && registration_(row[1]) === registration && String(row[4]) !== "nao";
  });
  return { blocked: Boolean(match), reason: match ? String(match[2] || "Acesso bloqueado.") : "" };
}

function locationHeaders_() {
  return ["id", "nome", "matricula", "empresa", "aparelho", "status", "latitude", "longitude", "precisao", "caminho", "data"];
}

function recordLocation_(input) {
  var name = String(input.name || "").trim();
  var registration = registration_(input.registration);
  var company = String(input.company || "").trim();
  var status = String(input.status || "");
  if (!name || !registration || !company) throw new Error("Nome, matrícula e empresa são obrigatórios.");
  if (status !== "capturada" && status !== "negada" && status !== "indisponivel" && status !== "erro") {
    throw new Error("Status de localização inválido.");
  }
  var block = blocked_({ name: name, registration: registration });
  if (block.blocked) throw new Error("Acesso bloqueado.");
  var latitude = typeof input.latitude === "number" ? input.latitude : "";
  var longitude = typeof input.longitude === "number" ? input.longitude : "";
  if (status === "capturada") {
    if (typeof latitude !== "number" || typeof longitude !== "number") throw new Error("Localização incompleta.");
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) throw new Error("Localização inválida.");
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet_("localizacoes", locationHeaders_()).appendRow([
      Utilities.getUuid(),
      name,
      registration,
      company,
      String(input.device || ""),
      status,
      latitude,
      longitude,
      typeof input.accuracyMeters === "number" ? input.accuracyMeters : "",
      String(input.path || "").slice(0, 180),
      String(input.createdAt || now_()),
    ]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function locationMap_(input) {
  requireAdmin_(input);
  var latest = {};
  rows_(sheet_("localizacoes", locationHeaders_())).forEach(function (row) {
    var registration = registration_(row[2]);
    var updatedAt = String(row[10] || "");
    if (!registration || !updatedAt) return;
    var current = latest[registration];
    if (current && String(current.updatedAt) > updatedAt) return;
    latest[registration] = {
      name: String(row[1] || ""),
      registration: registration,
      company: String(row[3] || ""),
      status: String(row[5] || ""),
      latitude: row[6] === "" || row[6] === null ? undefined : Number(row[6]),
      longitude: row[7] === "" || row[7] === null ? undefined : Number(row[7]),
      accuracyMeters: row[8] === "" || row[8] === null ? undefined : Number(row[8]),
      updatedAt: updatedAt,
    };
  });
  return { items: Object.keys(latest).map(function (key) { return latest[key]; }) };
}

function recordAccess_(input) {
  var name = String(input.name || "").trim();
  var registration = registration_(input.registration);
  var company = String(input.company || "").trim();
  if (!name || !registration || !company) throw new Error("Nome, matrícula e empresa são obrigatórios.");
  var block = blocked_({ name: name, registration: registration });
  if (block.blocked) throw new Error("Acesso bloqueado.");
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet_("acessos", ["nome", "matricula", "empresa", "data", "aparelho", "id"]).appendRow([
      name,
      registration,
      company,
      now_(),
      String(input.device || ""),
      Utilities.getUuid(),
    ]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function recordSearch_(input) {
  var text = String(input.text || "").trim();
  if (!text) throw new Error("Informe o texto da busca.");
  sheet_("buscas", ["texto", "empresa", "data"]).appendRow([
    text.slice(0, 240),
    String(input.company || "").trim(),
    now_(),
  ]);
  return { ok: true };
}

function recordHelp_(input) {
  var email = String(input.email || "").trim();
  var question = String(input.question || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
  if (question.length < 5) throw new Error("Descreva a dúvida.");
  var id = Utilities.getUuid();
  sheet_("ajudas", ["id", "email", "pergunta", "status", "resposta", "data", "nome", "matricula"]).appendRow([
    id,
    email,
    question,
    "aberto",
    "",
    now_(),
    String(input.name || "").trim(),
    registration_(input.registration),
  ]);
  return { ok: true, id: id };
}

function login_(input) {
  var login = String(input.login || "").trim().toLowerCase();
  var password = String(input.password || "");
  var admin = rows_(sheet_("admins", ["login", "hash", "salt", "ativo", "data"])).find(function (row) {
    return String(row[0]).toLowerCase() === login && String(row[3]) !== "nao";
  });
  if (!admin || hashPassword_(password, admin[2]) !== String(admin[1])) {
    throw new Error("Login ou senha inválidos.");
  }
  var token = Utilities.getUuid();
  CacheService.getScriptCache().put("adm:" + token, login, SESSION_HOURS * 3600);
  return { token: token, login: login };
}

function logout_(input) {
  var token = String(input.token || "");
  if (token) CacheService.getScriptCache().remove("adm:" + token);
  return { ok: true };
}

function requireAdmin_(input) {
  var token = String(input.token || "");
  var login = token ? CacheService.getScriptCache().get("adm:" + token) : "";
  if (!login) throw new Error("Entre com login e senha de ADM.");
  return login;
}

function dashboard_(input) {
  requireAdmin_(input);
  var accesses = rows_(sheet_("acessos", ["nome", "matricula", "empresa", "data", "aparelho", "id"])).map(function (row) {
    return {
      nome: String(row[0] || ""),
      matricula: String(row[1] || ""),
      empresa: String(row[2] || ""),
      data: String(row[3] || ""),
      aparelho: String(row[4] || ""),
    };
  });
  var people = {};
  accesses.forEach(function (item) {
    people[fold_(item.nome) + "|" + registration_(item.matricula)] = true;
  });
  var companiesMap = {};
  accesses.forEach(function (item) {
    var key = item.empresa || "Sem empresa";
    companiesMap[key] = (companiesMap[key] || 0) + 1;
  });
  var searches = rows_(sheet_("buscas", ["texto", "empresa", "data"]));
  var searchMap = {};
  searches.forEach(function (row) {
    var key = String(row[0] || "").trim();
    if (!key) return;
    searchMap[key] = (searchMap[key] || 0) + 1;
  });
  var helps = rows_(sheet_("ajudas", ["id", "email", "pergunta", "status", "resposta", "data", "nome", "matricula"])).map(function (row) {
    return {
      id: String(row[0] || ""),
      email: String(row[1] || ""),
      pergunta: String(row[2] || ""),
      status: String(row[3] || ""),
      resposta: String(row[4] || ""),
      data: String(row[5] || ""),
      nome: String(row[6] || ""),
      matricula: String(row[7] || ""),
    };
  });
  var blocked = rows_(sheet_("bloqueios", ["nome", "matricula", "motivo", "data", "ativo"]))
    .filter(function (row) { return String(row[4]) !== "nao"; })
    .map(function (row) {
      return {
        nome: String(row[0] || ""),
        matricula: String(row[1] || ""),
        motivo: String(row[2] || ""),
        data: String(row[3] || ""),
        ativo: true,
      };
    });
  var admins = rows_(sheet_("admins", ["login", "hash", "salt", "ativo", "data"])).map(function (row) {
    return {
      login: String(row[0] || ""),
      ativo: String(row[3]) !== "nao",
      data: String(row[4] || ""),
    };
  });
  return {
    peopleCount: Object.keys(people).length,
    accessCount: accesses.length,
    searchCount: searches.length,
    companies: Object.keys(companiesMap).map(function (name) {
      return { name: name, count: companiesMap[name] };
    }).sort(function (a, b) { return b.count - a.count; }),
    topSearches: Object.keys(searchMap).map(function (text) {
      return { text: text, count: searchMap[text] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 12),
    openHelp: helps.filter(function (item) { return item.status !== "respondido"; }).length,
    answeredHelp: helps.filter(function (item) { return item.status === "respondido"; }).length,
    blocked: blocked,
    admins: admins,
    accesses: accesses.slice(-40).reverse(),
    helps: helps.slice().reverse(),
  };
}

function block_(input) {
  requireAdmin_(input);
  var name = String(input.name || "").trim();
  var registration = registration_(input.registration);
  if (!name || !registration) throw new Error("Informe nome e matrícula.");
  var sheet = sheet_("bloqueios", ["nome", "matricula", "motivo", "data", "ativo"]);
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i += 1) {
    if (fold_(values[i][0]) === fold_(name) && registration_(values[i][1]) === registration) {
      sheet.getRange(i + 1, 3, 1, 3).setValues([[String(input.reason || "Bloqueado pelo ADM"), now_(), "sim"]]);
      return { ok: true };
    }
  }
  sheet.appendRow([name, registration, String(input.reason || "Bloqueado pelo ADM"), now_(), "sim"]);
  return { ok: true };
}

function unblock_(input) {
  requireAdmin_(input);
  var name = String(input.name || "").trim();
  var registration = registration_(input.registration);
  var sheet = sheet_("bloqueios", ["nome", "matricula", "motivo", "data", "ativo"]);
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i += 1) {
    if (fold_(values[i][0]) === fold_(name) && registration_(values[i][1]) === registration) {
      sheet.getRange(i + 1, 5).setValue("nao");
      return { ok: true };
    }
  }
  throw new Error("Bloqueio não encontrado.");
}

function createAdmin_(input) {
  requireAdmin_(input);
  var login = String(input.login || "").trim().toLowerCase();
  var password = String(input.password || "");
  if (!/^[a-z0-9._-]{3,32}$/.test(login)) throw new Error("Informe um login válido.");
  if (password.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
  var salt = Utilities.getUuid();
  upsertAdmin_(login, hashPassword_(password, salt), salt, true);
  return { ok: true };
}

function upsertAdmin_(login, hash, salt, active) {
  var sheet = sheet_("admins", ["login", "hash", "salt", "ativo", "data"]);
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i += 1) {
    if (String(values[i][0]).toLowerCase() === login) {
      sheet.getRange(i + 1, 1, 1, 5).setValues([[login, hash, salt, active ? "sim" : "nao", now_()]]);
      return;
    }
  }
  sheet.appendRow([login, hash, salt, active ? "sim" : "nao", now_()]);
}

function replyHelp_(input) {
  requireAdmin_(input);
  var id = String(input.id || "");
  var answer = String(input.answer || "").trim();
  if (!id || answer.length < 3) throw new Error("Escreva a resposta.");
  var sheet = sheet_("ajudas", ["id", "email", "pergunta", "status", "resposta", "data", "nome", "matricula"]);
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i += 1) {
    if (String(values[i][0]) === id) {
      var email = String(values[i][1] || "");
      var question = String(values[i][2] || "");
      MailApp.sendEmail({
        to: email,
        subject: "Resposta da Trilha Segura",
        body: "Você pediu ajuda na Trilha Segura.\n\nPergunta:\n" + question + "\n\nResposta:\n" + answer,
      });
      sheet.getRange(i + 1, 4, 1, 2).setValues([["respondido", answer]]);
      return { ok: true };
    }
  }
  throw new Error("Pedido de ajuda não encontrado.");
}
