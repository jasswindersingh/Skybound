// Paste into a new Apps Script project opened from a private Google Sheet.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet()
  if (!book) throw new Error('Open Apps Script from the destination spreadsheet.')
  const sheet = book.getSheetByName('Players') || book.insertSheet('Players')
  if (!sheet.getLastRow()) {
    sheet.appendRow(['Registered at', 'Name', 'Email', 'Submission ID'])
    sheet.setFrozenRows(1)
  }
  if (sheet.getRange('D1').getValue() !== 'Submission ID') throw new Error('Choose a fresh spreadsheet.')
  sheet.hideColumns(4)
  PropertiesService.getScriptProperties().setProperty('book',book.getId())
}

function doPost(e) {
  const reply = value => ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON)
  const lock = LockService.getScriptLock()
  try {
    if (!e.postData || e.postData.length > 2048) return reply({ok:false})
    const data = JSON.parse(e.postData.contents)
    if (typeof data.name !== 'string' || typeof data.email !== 'string' ||
        typeof data.id !== 'string' || data.website !== '' || data.consent !== true) return reply({ok:false})
    const name = data.name.trim(), email = data.email.trim()
    if (!/^[a-f0-9-]{36}$/.test(data.id) || !name || name.length > 80 ||
        email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        [name,email].some(s=>/^[=+@-]|[\x00-\x1f\x7f]/.test(s))) return reply({ok:false})
    if (!lock.tryLock(5000)) return reply({ok:false})
    const book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('book'))
    const sheet = book.getSheetByName('Players')
    const last = sheet.getLastRow()
    if (last>1 && sheet.getRange(2,4,last-1,1).createTextFinder(data.id).matchEntireCell(true).findNext())
      return reply({ok:true,id:data.id})
    sheet.appendRow([new Date(),name,email,data.id])
    SpreadsheetApp.flush()
    return reply({ok:true,id:data.id})
  } catch (_) { return reply({ok:false}) }
  finally { if (lock.hasLock()) lock.releaseLock() }
}
