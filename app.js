const $ = (selector) => document.querySelector(selector);
const number = (value) => Number.parseFloat(String(value).replace(',', '.')) || 0;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

const views = ['home', 'journal', 'gallery'];
function showView(name) {
  views.forEach((view) => $(`#${view}-view`).classList.toggle('active', view === name));
  document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.view === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'gallery') renderPhotos();
}
document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => showView(item.dataset.view)));
document.querySelectorAll('[data-go]').forEach((item) => item.addEventListener('click', () => showView(item.dataset.go)));

function evaluateShot() {
  const dose = number($('#shot-dose').value);
  const yieldGrams = number($('#shot-yield').value);
  const seconds = number($('#shot-time').value);
  const ratio = dose ? yieldGrams / dose : 0;
  const box = $('#diagnosis');
  let title = 'Uzupełnij dane ekstrakcji';
  let message = 'Wpisz dozę, uzysk i czas, aby otrzymać wskazówkę.';
  let mood = '';
  if (dose > 0 && yieldGrams > 0 && seconds > 0) {
    const short = ratio < 1.7;
    const long = ratio > 2.5;
    const fast = seconds < 25;
    const slow = seconds > 35;
    if (!short && !long && !fast && !slow) {
      title = 'W okolicy celu';
      message = `Uzysk ${ratio.toFixed(1).replace('.', ',')}:1 i ${seconds} sek. Spróbuj espresso — smak jest ostatecznym testem.`;
      mood = 'good';
    } else {
      mood = 'adjust';
      if (fast && slow) { // defensive; mutually exclusive for valid time values
        title = 'Sprawdź czas ekstrakcji';
        message = 'Wpisz czas w sekundach, np. 28.';
      } else if (short && fast) {
        title = 'Ekstrakcja krótka i szybka';
        message = 'Spróbuj zmielić drobniej. Możesz też zwiększyć uzysk, jeśli espresso smakuje zbyt kwaśno.';
      } else if (short && slow) {
        title = 'Uzysk jest niski, czas długi';
        message = 'Spróbuj zwiększyć uzysk. Jeśli smak jest gorzki lub ściągający, zmiel odrobinę grubiej.';
      } else if (long && fast) {
        title = 'Uzysk duży, ekstrakcja szybka';
        message = 'Zmniejsz uzysk do ok. 1,7–2,5× dozy; jeśli nadal leci szybko, zmiel drobniej.';
      } else if (long && slow) {
        title = 'Ekstrakcja długa i duża';
        message = 'Zmniejsz uzysk; jeśli espresso jest gorzkie lub ściągające, spróbuj grubszego mielenia.';
      } else if (fast) {
        title = 'Ekstrakcja przebiegła szybko';
        message = 'Spróbuj zmielić drobniej. Zmieniaj ustawienie małymi krokami i porównuj smak.';
      } else if (slow) {
        title = 'Ekstrakcja trwała długo';
        message = 'Spróbuj zmielić grubiej. Zmieniaj ustawienie małymi krokami i porównuj smak.';
      } else if (short) {
        title = 'Uzysk jest niski';
        message = 'Rozważ nieco większy uzysk (około 1,7–2,5× dozy) i oceń smak.';
      } else {
        title = 'Uzysk jest wysoki';
        message = 'Rozważ nieco mniejszy uzysk (około 1,7–2,5× dozy) i oceń smak.';
      }
    }
  }
  box.className = `diagnosis ${mood}`;
  box.innerHTML = `<span class="diagnosis-mark">${mood === 'good' ? '✓' : mood ? '↗' : '·'}</span><div><b>${title}</b><p>${message}</p></div>`;
}
document.querySelectorAll('.espresso-input').forEach((input) => input.addEventListener('input', evaluateShot));

const storageKey = 'kawa-brew-journal-v1';
const catalogKey = 'kawa-coffee-catalog-v1';
const lastCoffeeKey = 'kawa-last-coffee-v1';
function readEntries() {
  try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
  catch { return []; }
}
function readCatalog() {
  try {
    const saved = JSON.parse(localStorage.getItem(catalogKey) || '{"roasters":{}}');
    return saved && saved.roasters && typeof saved.roasters === 'object' ? saved : { roasters: {} };
  } catch { return { roasters: {} }; }
}
function writeCatalog(catalog) { localStorage.setItem(catalogKey, JSON.stringify(catalog)); }
function readLastCoffee() {
  try { return JSON.parse(localStorage.getItem(lastCoffeeKey) || '{}'); }
  catch { return {}; }
}
function populateBeanOptions(roastery, selectedBean = '') {
  const beanSelect = $('#bean');
  const addBean = $('#add-bean');
  const coffees = readCatalog().roasters[roastery] || [];
  beanSelect.replaceChildren(new Option(roastery ? 'Wybierz kawę' : 'Najpierw wybierz palarnię', ''));
  coffees.forEach((coffee) => beanSelect.add(new Option(coffee, coffee)));
  beanSelect.disabled = !roastery;
  addBean.disabled = !roastery;
  if (selectedBean && coffees.includes(selectedBean)) beanSelect.value = selectedBean;
}
function populateCatalog(selectedRoastery = '', selectedBean = '') {
  const select = $('#roastery');
  select.replaceChildren(new Option('Wybierz palarnię', ''));
  Object.keys(readCatalog().roasters).forEach((name) => select.add(new Option(name, name)));
  if (selectedRoastery && Object.hasOwn(readCatalog().roasters, selectedRoastery)) select.value = selectedRoastery;
  populateBeanOptions(select.value, selectedBean);
}
$('#roastery').addEventListener('change', () => populateBeanOptions($('#roastery').value));
$('#add-roastery').addEventListener('click', () => {
  const name = prompt('Podaj nazwę palarni:');
  if (!name?.trim()) return;
  const catalog = readCatalog();
  const existing = Object.keys(catalog.roasters).find((item) => item.toLocaleLowerCase('pl') === name.trim().toLocaleLowerCase('pl'));
  const roastery = existing || name.trim().slice(0, 60);
  catalog.roasters[roastery] ||= [];
  writeCatalog(catalog);
  populateCatalog(roastery);
});
$('#add-bean').addEventListener('click', () => {
  const roastery = $('#roastery').value;
  if (!roastery) return;
  const name = prompt(`Dodaj kawę z palarni „${roastery}”:`);
  if (!name?.trim()) return;
  const catalog = readCatalog();
  const coffees = catalog.roasters[roastery] || [];
  const existing = coffees.find((item) => item.toLocaleLowerCase('pl') === name.trim().toLocaleLowerCase('pl'));
  const coffee = existing || name.trim().slice(0, 60);
  if (!existing) coffees.push(coffee);
  catalog.roasters[roastery] = coffees;
  writeCatalog(catalog);
  populateCatalog(roastery, coffee);
});
function renderEntries() {
  const entries = readEntries();
  $('#entry-count').textContent = entries.length ? `Ostatnie parzenia · ${entries.length}` : 'Ostatnie parzenia';
  $('#clear-entries').hidden = !entries.length;
  $('#entries').innerHTML = entries.length ? entries.map((entry) => {
    const isLegacyBrew = entry.yield === undefined && entry.water !== undefined;
    const output = entry.yield ?? entry.water ?? '—';
    const grind = entry.grind ? `<span><b>${escapeHTML(entry.grind)}</b> mielenie</span>` : '';
    const roasteryLine = entry.roastery ? `<span class="entry-roastery">${escapeHTML(entry.roastery)}</span>` : '';
    return `<article class="entry"><div class="entry-top"><div>${roasteryLine}<h3>${escapeHTML(entry.bean)}</h3><span class="entry-date">${escapeHTML(entry.date)}</span></div><span class="entry-method">${escapeHTML(entry.method || 'Espresso')}</span></div>
      <div class="entry-stats"><span><b>${escapeHTML(entry.coffee)} g</b> ${isLegacyBrew ? 'kawa' : 'doza'}</span><span><b>${escapeHTML(output)} g</b> ${isLegacyBrew ? 'woda' : 'uzysk'}</span><span><b>${escapeHTML(entry.time)}</b></span>${grind}</div>
      ${entry.notes ? `<p class="entry-notes">${escapeHTML(entry.notes)}</p>` : ''}</article>`;
  }).join('') : '<div class="empty-state">Nie ma jeszcze parzeń. Zapisz pierwszą ekstrakcję i zacznij tworzyć swoją recepturę.</div>';
}

function downloadJournalBackup(entries) {
  const backup = {
    app: 'Kawa',
    formatVersion: 1,
    createdAt: new Date().toISOString(),
    catalog: readCatalog(),
    entries
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  link.href = url;
  link.download = `kawa-dziennik-${stamp}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('#today').textContent = new Date().toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const previousCoffee = readLastCoffee();
populateCatalog(previousCoffee.roastery, previousCoffee.bean);
$('#use-recipe').addEventListener('click', () => {
  $('#brew-coffee').value = $('#shot-dose').value;
  $('#brew-yield').value = $('#shot-yield').value;
  $('#brew-time').value = $('#shot-time').value;
  $('#brew-grind').value = $('#shot-grind').value;
  showView('journal');
  $('#bean').focus({ preventScroll: true });
});
$('#brew-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const date = new Date();
  const entries = readEntries();
  const roastery = $('#roastery').value;
  const bean = $('#bean').value;
  entries.unshift({
    roastery, bean, coffee: number($('#brew-coffee').value), yield: number($('#brew-yield').value),
    time: `${number($('#brew-time').value)} sek`, grind: $('#brew-grind').value.trim(),
    method: $('#method').value, notes: $('#notes').value.trim(),
    date: date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })
  });
  try {
    localStorage.setItem(storageKey, JSON.stringify(entries));
    localStorage.setItem(lastCoffeeKey, JSON.stringify({ roastery, bean }));
    downloadJournalBackup(entries);
    event.target.reset();
    populateCatalog(roastery, bean);
    renderEntries();
    showView('journal');
  } catch {
    alert('Nie udało się zapisać. Sprawdź wolne miejsce w pamięci przeglądarki.');
  }
});
$('#restore-input').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.app !== 'Kawa' || !Array.isArray(backup.entries) || !backup.entries.every((entry) => entry && typeof entry.bean === 'string' && typeof entry.date === 'string')) {
      throw new Error('Nieprawidłowy plik kopii dziennika.');
    }
    if (!confirm(`Zastąpić obecny dziennik wpisami z kopii (${backup.entries.length})?`)) return;
    const catalog = backup.catalog?.roasters ? backup.catalog : readCatalog();
    backup.entries.forEach((entry) => {
      if (!entry.roastery || !entry.bean) return;
      catalog.roasters[entry.roastery] ||= [];
      if (!catalog.roasters[entry.roastery].includes(entry.bean)) catalog.roasters[entry.roastery].push(entry.bean);
    });
    writeCatalog(catalog);
    localStorage.setItem(storageKey, JSON.stringify(backup.entries));
    const latest = backup.entries[0];
    if (latest?.roastery && latest?.bean) localStorage.setItem(lastCoffeeKey, JSON.stringify({ roastery: latest.roastery, bean: latest.bean }));
    populateCatalog(latest?.roastery, latest?.bean);
    renderEntries();
    alert('Dziennik został przywrócony.');
  } catch (error) {
    alert(error.message || 'Nie udało się odczytać pliku kopii.');
  }
});
$('#clear-entries').addEventListener('click', () => {
  if (confirm('Usunąć wszystkie zapisane parzenia?')) {
    localStorage.removeItem(storageKey);
    renderEntries();
  }
});

const dbName = 'kawa-photo-gallery';
function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function savePhoto(file) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.objectStore('photos').add({ name: file.name, type: file.type, blob: file, added: Date.now() });
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function getPhotos() {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction('photos', 'readonly').objectStore('photos').getAll();
    request.onsuccess = () => { db.close(); resolve(request.result.reverse()); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}
async function deletePhoto(id) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.objectStore('photos').delete(Number(id));
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function renderPhotos() {
  const gallery = $('#gallery');
  gallery.querySelectorAll('.photo-url').forEach((image) => URL.revokeObjectURL(image.src));
  try {
    const photos = await getPhotos();
    gallery.innerHTML = photos.length ? photos.map((photo) => `<article class="photo-card"><img class="photo-url" src="${URL.createObjectURL(photo.blob)}" alt="${escapeHTML(photo.name)}"><div class="photo-caption"><span>${escapeHTML(photo.name || 'Moje latte art')}</span><button type="button" class="photo-delete" data-delete-photo="${photo.id}" aria-label="Usuń zdjęcie">Usuń</button></div></article>`).join('') : '<div class="gallery-empty"><span>✿</span><b>Twoja galeria zaczyna się tutaj</b><p>Wybierz zdjęcia latte art z biblioteki zdjęć i zachowaj swoje ulubione wzory.</p></div>';
    gallery.querySelectorAll('[data-delete-photo]').forEach((button) => button.addEventListener('click', async () => {
      await deletePhoto(button.dataset.deletePhoto);
      renderPhotos();
    }));
    $('#gallery-status').textContent = photos.length ? `${photos.length} ${photos.length === 1 ? 'zdjęcie' : 'zdjęć'} zapisanych na tym urządzeniu` : '';
  } catch {
    gallery.innerHTML = '<div class="empty-state">Przeglądarka nie udostępniła pamięci galerii. Otwórz aplikację przez bezpieczny adres HTTPS.</div>';
  }
}
$('#photo-input').addEventListener('change', async (event) => {
  const files = [...event.target.files].filter((file) => file.type.startsWith('image/'));
  try {
    for (const file of files) await savePhoto(file);
    if (navigator.storage?.persist) await navigator.storage.persist();
    renderPhotos();
  } catch {
    $('#gallery-status').textContent = 'Nie udało się zapisać zdjęć. Spróbuj wybrać mniejsze pliki.';
  }
  event.target.value = '';
});

evaluateShot();
renderEntries();
renderPhotos();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
