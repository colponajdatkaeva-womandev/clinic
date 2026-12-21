/**
 * Aethera Med — CRM в Google Таблице.
 *
 * Сайт отправляет сюда каждую заявку, заказ, оплату и вопрос из чат-бота,
 * а скрипт добавляет строку на нужный лист: «Записи», «Аптека», «Оплаты», «Чат-бот».
 * Листы и заголовки создаются автоматически.
 *
 * Установка:
 * 1. Откройте Google Таблицу → Расширения → Apps Script.
 * 2. Удалите всё в редакторе и вставьте этот код.
 * 3. Замените SECRET ниже на свою длинную случайную строку (и запишите её —
 *    она же нужна в Vercel как GOOGLE_SHEETS_SECRET).
 * 4. Нажмите «Начать развертывание» → «Новое развертывание» → тип «Веб-приложение».
 *    Выполнять как: «Я». У кого есть доступ: «Все». Нажмите «Развернуть»,
 *    разрешите доступ к таблице и скопируйте URL веб-приложения (…/exec).
 * 5. В Vercel добавьте GOOGLE_SHEETS_WEBHOOK_URL (этот URL) и GOOGLE_SHEETS_SECRET.
 */

const SECRET = 'ЗАМЕНИТЕ-НА-СВОЮ-СЕКРЕТНУЮ-СТРОКУ';

const ALLOWED_SHEETS = ['Записи', 'Аптека', 'Оплаты', 'Чат-бот'];
const HEADER_COLOR = '#09303a';

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!SECRET || SECRET.indexOf('ЗАМЕНИТЕ') === 0 || data.secret !== SECRET) {
      return json_({ ok: false, error: 'unauthorized' });
    }
    const rows = Array.isArray(data.rows) ? data.rows.slice(0, 10) : [];
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      rows.forEach(function (r) {
        if (r && ALLOWED_SHEETS.indexOf(r.sheet) !== -1 && r.record) {
          appendRecord_(r.sheet, r.record);
        }
      });
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true, saved: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Открытие URL в браузере просто показывает, что скрипт работает.
function doGet() {
  return json_({ ok: true, service: 'Aethera Med CRM' });
}

function appendRecord_(sheetName, record) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  const keys = Object.keys(record);
  let headers = [];
  if (sheet.getLastRow() > 0 && sheet.getLastColumn() > 0) {
    headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  }

  // Добавляем недостающие колонки в конец.
  const missing = keys.filter(function (k) { return headers.indexOf(k) === -1; });
  if (missing.length) {
    headers = headers.concat(missing);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange.setFontWeight('bold').setFontColor('#ffffff').setBackground(HEADER_COLOR);
    sheet.setFrozenRows(1);
  }

  const row = headers.map(function (h) {
    const v = record[h];
    if (v === undefined || v === null) return '';
    // Не даём тексту из формы стать формулой.
    if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
    return v;
  });
  sheet.appendRow(row);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
