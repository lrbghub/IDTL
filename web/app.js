'use strict';

/* =========================================================
   Care Companion — web version
   Data is stored only in this browser (localStorage).
   Languages: Google Translate website widget (no API key).
   Camera reading: Tesseract.js, runs on the phone.
   ========================================================= */

const MAX_CONTACTS = 6;
const APPT_OFFSETS = [24 * 60, 60];   // appointment reminders, minutes before
const SNOOZE_MIN = 10;
const ALARM_REPEAT_MS = 9000;
const ALARM_MAX_CYCLES = 20;          // about 3 minutes, then it stops on its own

/* Languages: [Google code, native name, English name, speech tag, fallback voice language].
   The fallback is used when the phone has no voice for that language (same script, so it reads well).
   Google Translate does not support Bodo or Kashmiri yet. */
const INDIAN_LANGS = [
  ['en', 'English', 'English', 'en-IN'],
  ['hi', 'हिन्दी', 'Hindi', 'hi-IN'],
  ['bn', 'বাংলা', 'Bengali', 'bn-IN'],
  ['te', 'తెలుగు', 'Telugu', 'te-IN'],
  ['mr', 'मराठी', 'Marathi', 'mr-IN', 'hi'],
  ['ta', 'தமிழ்', 'Tamil', 'ta-IN'],
  ['gu', 'ગુજરાતી', 'Gujarati', 'gu-IN'],
  ['kn', 'ಕನ್ನಡ', 'Kannada', 'kn-IN'],
  ['ml', 'മലയാളം', 'Malayalam', 'ml-IN'],
  ['pa', 'ਪੰਜਾਬੀ', 'Punjabi', 'pa-IN'],
  ['or', 'ଓଡ଼ିଆ', 'Odia', 'or-IN'],
  ['ur', 'اردو', 'Urdu', 'ur-IN'],
  ['as', 'অসমীয়া', 'Assamese', 'as-IN', 'bn'],
  ['mai', 'मैथिली', 'Maithili', 'mai-IN', 'hi'],
  ['sa', 'संस्कृतम्', 'Sanskrit', 'sa-IN', 'hi'],
  ['ne', 'नेपाली', 'Nepali', 'ne-NP', 'hi'],
  ['gom', 'कोंकणी', 'Konkani', 'gom-IN', 'mr'],
  ['sd', 'سنڌي', 'Sindhi', 'sd-IN', 'ur'],
  ['doi', 'डोगरी', 'Dogri', 'doi-IN', 'hi'],
  ['mni-Mtei', 'ꯃꯤꯇꯩꯂꯣꯟ', 'Manipuri (Meitei)', 'mni-IN'],
  ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ', 'Santali (Ol Chiki)', 'sat-IN'],
  ['sat-Latn', 'Santali', 'Santali (Latin)', 'sat-IN'],
  ['bho', 'भोजपुरी', 'Bhojpuri', 'bho-IN', 'hi'],
  ['awa', 'अवधी', 'Awadhi', 'awa-IN', 'hi'],
  ['mwr', 'मारवाड़ी', 'Marwadi', 'mwr-IN', 'hi'],
  ['tcy', 'ತುಳು', 'Tulu', 'tcy-IN', 'kn'],
  ['kha', 'Khasi', 'Khasi', 'kha-IN'],
  ['lus', 'Mizo ṭawng', 'Mizo', 'lus-IN'],
  ['trp', 'Kokborok', 'Kokborok', 'trp-IN'],
];
const WORLD_LANGS = [
  ['es', 'Español', 'Spanish', 'es-ES'], ['fr', 'Français', 'French', 'fr-FR'], ['de', 'Deutsch', 'German', 'de-DE'],
  ['pt', 'Português', 'Portuguese', 'pt-BR'], ['ar', 'العربية', 'Arabic', 'ar-SA'], ['zh-CN', '中文', 'Chinese', 'zh-CN'],
  ['ja', '日本語', 'Japanese', 'ja-JP'], ['ko', '한국어', 'Korean', 'ko-KR'], ['ru', 'Русский', 'Russian', 'ru-RU'],
  ['id', 'Bahasa Indonesia', 'Indonesian', 'id-ID'], ['tr', 'Türkçe', 'Turkish', 'tr-TR'], ['it', 'Italiano', 'Italian', 'it-IT'],
  ['vi', 'Tiếng Việt', 'Vietnamese', 'vi-VN'], ['th', 'ไทย', 'Thai', 'th-TH'], ['sw', 'Kiswahili', 'Swahili', 'sw-KE'],
  ['tl', 'Filipino', 'Filipino', 'fil-PH'], ['si', 'සිංහල', 'Sinhala', 'si-LK'], ['ms', 'Bahasa Melayu', 'Malay', 'ms-MY'],
];
const LANGS = [...INDIAN_LANGS, ...WORLD_LANGS];
/* Every language Google Translate supports (code|English name). */
const GOOGLE_LANGS = 'ab|Abkhaz;ace|Acehnese;ach|Acholi;aa|Afar;af|Afrikaans;sq|Albanian;alz|Alur;am|Amharic;ar|Arabic;hy|Armenian;as|Assamese;av|Avar;awa|Awadhi;ay|Aymara;az|Azerbaijani;ban|Balinese;bal|Baluchi;bm|Bambara;bci|Baoulé;ba|Bashkir;eu|Basque;btx|Batak Karo;bts|Batak Simalungun;bbc|Batak Toba;be|Belarusian;bem|Bemba;bn|Bengali;bew|Betawi;bho|Bhojpuri;bik|Bikol;bs|Bosnian;br|Breton;bg|Bulgarian;bua|Buryat;yue|Cantonese;ca|Catalan;ceb|Cebuano;ch|Chamorro;ce|Chechen;ny|Chichewa;zh-CN|Chinese (Simplified);zh-TW|Chinese (Traditional);chk|Chuukese;cv|Chuvash;co|Corsican;crh|Crimean Tatar (Cyrillic);crh-Latn|Crimean Tatar (Latin);hr|Croatian;cs|Czech;da|Danish;fa-AF|Dari;dv|Dhivehi;din|Dinka;doi|Dogri;dov|Dombe;nl|Dutch;dyu|Dyula;dz|Dzongkha;en|English;eo|Esperanto;et|Estonian;ee|Ewe;fo|Faroese;fj|Fijian;tl|Filipino;fi|Finnish;fon|Fon;fr|French;fr-CA|French (Canada);fy|Frisian;fur|Friulian;ff|Fulani;gaa|Ga;gl|Galician;ka|Georgian;de|German;el|Greek;gn|Guarani;gu|Gujarati;ht|Haitian Creole;cnh|Hakha Chin;ha|Hausa;haw|Hawaiian;iw|Hebrew;hil|Hiligaynon;hi|Hindi;hmn|Hmong;hu|Hungarian;hrx|Hunsrik;iba|Iban;is|Icelandic;ig|Igbo;ilo|Ilocano;id|Indonesian;iu-Latn|Inuktut (Latin);iu|Inuktut (Syllabics);ga|Irish Gaelic;it|Italian;jam|Jamaican Patois;ja|Japanese;jw|Javanese;kac|Jingpo;kl|Kalaallisut;kn|Kannada;kr|Kanuri;pam|Kapampangan;kk|Kazakh;kha|Khasi;km|Khmer;cgg|Kiga;kg|Kikongo;rw|Kinyarwanda;ktu|Kituba;trp|Kokborok;kv|Komi;gom|Konkani;ko|Korean;kri|Krio;ku|Kurdish (Kurmanji);ckb|Kurdish (Sorani);ky|Kyrgyz;lo|Lao;ltg|Latgalian;la|Latin;lv|Latvian;lij|Ligurian;li|Limburgish;ln|Lingala;lt|Lithuanian;lmo|Lombard;lg|Luganda;luo|Luo;lb|Luxembourgish;mk|Macedonian;mad|Madurese;mai|Maithili;mak|Makassar;mg|Malagasy;ms|Malay;ms-Arab|Malay (Jawi);ml|Malayalam;mt|Maltese;mam|Mam;gv|Manx;mi|Maori;mr|Marathi;mh|Marshallese;mwr|Marwadi;mfe|Mauritian Creole;chm|Meadow Mari;mni-Mtei|Meiteilon (Manipuri);min|Minang;lus|Mizo;mn|Mongolian;my|Myanmar (Burmese);bm-Nkoo|N\'Ko;nhe|Nahuatl (Eastern Huasteca);ndc-ZW|Ndau;nr|Ndebele (South);new|Nepal Bhasa (Newari);ne|Nepali;no|Norwegian;nus|Nuer;oc|Occitan;or|Odia (Oriya);om|Oromo;os|Ossetian;pag|Pangasinan;pap|Papiamento;ps|Pashto;fa|Persian;pl|Polish;pt|Portuguese (Brazil);pt-PT|Portuguese (Portugal);pa|Punjabi (Gurmukhi);pa-Arab|Punjabi (Shahmukhi);qu|Quechua;kek|Qʼeqchiʼ;rom|Romani;ro|Romanian;rn|Rundi;ru|Russian;se|Sami (North);sm|Samoan;sg|Sango;sa|Sanskrit;sat-Latn|Santali (Latin);sat|Santali (Ol Chiki);gd|Scots Gaelic;nso|Sepedi;sr|Serbian;st|Sesotho;crs|Seychellois Creole;shn|Shan;sn|Shona;scn|Sicilian;szl|Silesian;sd|Sindhi;si|Sinhala;sk|Slovak;sl|Slovenian;so|Somali;es|Spanish;su|Sundanese;sus|Susu;sw|Swahili;ss|Swati;sv|Swedish;ty|Tahitian;tg|Tajik;ber-Latn|Tamazight;ber|Tamazight (Tifinagh);ta|Tamil;tt|Tatar;te|Telugu;tet|Tetum;th|Thai;bo|Tibetan;ti|Tigrinya;tiv|Tiv;tpi|Tok Pisin;to|Tongan;lua|Tshiluba;ts|Tsonga;tn|Tswana;tcy|Tulu;tum|Tumbuka;tr|Turkish;tk|Turkmen;tyv|Tuvan;ak|Twi;udm|Udmurt;uk|Ukrainian;ur|Urdu;ug|Uyghur;uz|Uzbek;ve|Venda;vec|Venetian;vi|Vietnamese;war|Waray;cy|Welsh;wo|Wolof;xh|Xhosa;sah|Yakut;yi|Yiddish;yo|Yoruba;yua|Yucatec Maya;zap|Zapotec;zu|Zulu';

const SERVICES = [
  { name: 'Blinkit', emoji: '🛵', note: 'Medicines & essentials in minutes', site: 'https://blinkit.com', search: q => 'https://blinkit.com/s/?q=' + encodeURIComponent(q) },
  { name: 'Tata 1mg', emoji: '💊', site: 'https://www.1mg.com', search: q => 'https://www.1mg.com/search/all?name=' + encodeURIComponent(q) },
  { name: 'PharmEasy', emoji: '💙', site: 'https://pharmeasy.in', search: q => 'https://pharmeasy.in/search/all?name=' + encodeURIComponent(q) },
  { name: 'Apollo 24|7', emoji: '🏥', site: 'https://www.apollopharmacy.in', search: q => 'https://www.apollopharmacy.in/search-medicines/' + encodeURIComponent(q) },
  { name: 'Netmeds', emoji: '🟢', site: 'https://www.netmeds.com', search: q => 'https://www.netmeds.com/catalogsearch/result/' + encodeURIComponent(q) + '/all' },
];

const SCREENS = {
  login: { title: 'Log in', help: 'Welcome. To log in, tap your name, type your password, and press Log in. If you are new, press Create account, type your name and choose a password.' },
  home: { title: 'Care Companion', help: 'This is the home screen. Tap a big button to open a feature, or tap Tap and speak, and say what you want. The yellow Quick button gives fast access to an ambulance and medicine shops.' },
  sos: { title: 'Emergency SOS', help: 'Press the big red SOS button. After 5 seconds, WhatsApp opens with an alert and your location for your emergency contacts. Press send. Press cancel to stop.' },
  medicine: { title: 'Medicines', help: 'Here you see today\'s medicines. Press I took it after you take a medicine. Press Add medicine to add one. You can take a photo of the medicine instead of typing.' },
  doctor: { title: 'Doctor', help: 'Here you can save your doctors and your appointments. You will be reminded one day before and one hour before each appointment.' },
  delivery: { title: 'Order Medicines', help: 'Type, say, or take a photo of a medicine name, then press Search on a shop like Blinkit. You can also find a pharmacy near you.' },
  family: { title: 'Family Contacts', help: 'Here are your family and emergency contacts. Press Call to call someone, or WhatsApp to send a message. You can save up to six people.' },
  settings: { title: 'Settings', help: 'Here you can choose your language, turn the voice on or off, and set the alarm sound.' },
};

const COMMANDS_HELP = 'You can say: medicine, doctor, order medicine, family, read reminders, call followed by a name, or emergency to start an SOS alert.';

const CHEERS = [
  'Every dose is a step toward feeling better 💪',
  'You are doing great! Keep it up 🌟',
  'Small steps every day make a big difference 🌱',
  'Your family is proud of you ❤️',
  'Taking care of yourself is a gift to everyone who loves you 🎁',
  'One day at a time — you have got this! ☀️',
  'Healthy habits, happy heart 💚',
  'A little care today, a brighter tomorrow 🌈',
];
const PRAISE = ['Well done! 🎉', 'Great job! ⭐', 'Super! Keep it up 💪', 'Wonderful! 🌟', 'Brilliant! 👏'];

/* Voice command words in English and Indian languages. */
const KW = {
  sos: ['sos', 'emergency', 'help me', 'save me', 'danger', 'ambulance', 'बचाओ', 'मदद', 'आपातकाल', 'एम्बुलेंस', 'मदत', 'वाचवा', 'বাঁচাও', 'সাহায্য', 'உதவி', 'காப்பாற்று', 'సహాయం', 'కాపాడండి', 'ಸಹಾಯ', 'ಕಾಪಾಡಿ', 'സഹായം', 'രക്ഷിക്കൂ', 'મદદ', 'બચાવો', 'ਮਦਦ', 'ਬਚਾਓ'],
  read: ['read', 'remind', 'what do i', 'today', 'पढ़', 'सुनाओ', 'याद', 'वाचा', 'পড়ো', 'படி', 'చదువు', 'ಓದು', 'വായിക്കൂ', 'વાંચો'],
  delivery: ['order', 'buy', 'deliver', 'pharmacy', 'chemist', 'shop', 'blinkit', 'मंगा', 'खरीद', 'ऑर्डर', 'दुकान', 'অর্ডার', 'ஆர்டர்', 'ఆర్డర్', 'ಆರ್ಡರ್', 'ഓർഡർ', 'ઓર્ડર'],
  medicine: ['medicine', 'tablet', 'pill', 'dose', 'दवा', 'दवाई', 'गोली', 'औषध', 'गोळी', 'ওষুধ', 'மருந்து', 'மாத்திரை', 'మందు', 'మాత్ర', 'ಔಷಧ', 'ಮಾತ್ರೆ', 'മരുന്ന്', 'ગોળી', 'દવા', 'ਦਵਾਈ'],
  doctor: ['doctor', 'appointment', 'hospital', 'clinic', 'डॉक्टर', 'डाक्टर', 'अस्पताल', 'ডাক্তার', 'மருத்துவர்', 'டாக்டர்', 'డాక్టర్', 'ವೈದ್ಯ', 'ಡಾಕ್ಟರ್', 'ഡോക്ടർ', 'ડૉક્ટર', 'ਡਾਕਟਰ'],
  family: ['family', 'contact', 'son', 'daughter', 'people', 'परिवार', 'कुटुंब', 'পরিবার', 'குடும்பம்', 'కుటుంబం', 'ಕುಟುಂಬ', 'കുടുംബം', 'પરિવાર', 'ਪਰਿਵਾਰ'],
  call: ['फोन', 'फ़ोन', 'कॉल', 'ফোন', 'கால்', 'ఫోన్', 'ಫೋನ್', 'ഫോൺ', 'ફોન'],
  settings: ['setting', 'language', 'सेटिंग', 'भाषा'],
  home: ['home', 'back', 'main', 'घर', 'होम'],
  help: ['help', 'what can', 'how', 'सहायता', 'कैसे'],
};

/* ---------- login session & storage ----------
   User accounts (name + password) live in data\users.json on this computer, checked by the
   app's local server (/api/login). In the browser we only remember who is logged in.
   Shared keys:   cc_session, cc_lastLang, cc_tr_<language>  (translations)
   Per-user keys: cc_u_<userId>_<name>  — so every user has their own medicines, contacts… */
const GLOBAL = {
  get(key, fallback) {
    try { const v = localStorage.getItem('cc_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('cc_' + key, JSON.stringify(value)); return true; } catch { return false; }
  },
  del(key) { try { localStorage.removeItem('cc_' + key); } catch { } },
};
const SESSION = GLOBAL.get('session', null); // { id, name } of the logged-in user, or null
const USER_KEYS = ['contacts', 'medicines', 'doctors', 'appointments', 'settings', 'taken', 'history', 'fired', 'snooze', 'firedAppt'];
const userPrefix = () => (SESSION ? `cc_u_${SESSION.id}_` : 'cc_guest_');

const LS = {
  get(key, fallback) {
    try { const v = localStorage.getItem(userPrefix() + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(userPrefix() + key, JSON.stringify(value)); return true; } catch { toast('⚠️ Could not save — phone storage is full.'); return false; }
  },
};

/** Data saved before logins existed goes to the first person who logs in on this device. */
function claimOldData(userId) {
  if (GLOBAL.get('oldDataClaimed', false)) return;
  for (const k of USER_KEYS) {
    const old = localStorage.getItem('cc_' + k);
    const target = `cc_u_${userId}_${k}`;
    if (old !== null && localStorage.getItem(target) === null) localStorage.setItem(target, old);
    localStorage.removeItem('cc_' + k);
  }
  GLOBAL.set('oldDataClaimed', true);
}

const S = {
  contacts: LS.get('contacts', []),
  medicines: LS.get('medicines', []),
  doctors: LS.get('doctors', []),
  appointments: LS.get('appointments', []),
  settings: Object.assign({
    name: SESSION ? SESSION.name : '', emergency: '112', ambulance: '108', countryCode: '91',
    voice: true, slow: true, alarm: true, tellFamily: true,
  }, LS.get('settings', {})),
};
const save = key => LS.set(key, S[key]);
const saveSettings = () => save('settings');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- helpers ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** User data (names, numbers) is never machine-translated. */
const nt = s => `<span class="notranslate">${esc(s)}</span>`;
const pad = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dayKey(new Date());
const nowHHMM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const minutesOf = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const cleanPhone = p => String(p).replace(/[^\d+]/g, '');
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Dates and times are written by the browser in the chosen language. */
function locale() {
  const tag = speechTag(currentLang());
  try { new Intl.DateTimeFormat(tag); return tag; } catch { return 'en-IN'; }
}
function fmtTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  if (currentLang() === 'en') return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
}
const fmtDate = d => d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtDateTime = ts => new Date(ts).toLocaleString(locale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
function spokenDateTime(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + fmtTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
}
const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function smsLink(numbers, body) {
  return `sms:${numbers.map(cleanPhone).join(',')}${isIOS() ? '&' : '?'}body=${encodeURIComponent(body)}`;
}
/** WhatsApp link with the message already typed. Numbers without a country code get the one from Settings. */
function waLink(phone, text) {
  const raw = cleanPhone(phone);
  let p = raw.replace(/^\+/, '');
  if (raw.startsWith('00')) p = raw.slice(2);
  else if (!raw.startsWith('+') && p.replace(/^0+/, '').length <= 10) p = cleanPhone(S.settings.countryCode).replace(/\D/g, '') + p.replace(/^0+/, '');
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
}

/* The toast is a "popover" so it shows on top of open dialogs too. */
let toastTimer;
function toast(msg, ms = 3500) {
  const t = $('#toast');
  t.textContent = msg;
  clearTimeout(toastTimer);
  if (t.showPopover) { try { t.hidePopover(); } catch { } t.showPopover(); } else t.hidden = false;
  toastTimer = setTimeout(hideToast, ms);
}
function hideToast() {
  const t = $('#toast');
  if (t.hidePopover) { try { t.hidePopover(); } catch { } } else t.hidden = true;
}

/* ---------- language (Google Translate API) ----------
   English is the default. For any other language, every text on screen is sent to Google
   Translate (translate.googleapis.com) once, and the answers are remembered on this device,
   so the app is quick and still works with the same words offline. */
function currentLang() { return S.settings.lang || GLOBAL.get('lastLang', 'en'); }
const ALL_LANGS = GOOGLE_LANGS.split(';').map(s => s.split('|'));
const RTL_LANGS = new Set(['ar', 'iw', 'ur', 'fa', 'fa-AF', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb', 'pa-Arab', 'ms-Arab']);
const langInfo = code => LANGS.find(l => l[0] === code);
const speechTag = code => langInfo(code)?.[3] || code;
const langName = code => langInfo(code)?.[1] || ALL_LANGS.find(l => l[0] === code)?.[1] || code;

const I18N = { lang: 'en', cache: {}, failedOnce: false, saveTimer: null };
function loadTranslations() {
  I18N.lang = currentLang();
  I18N.cache = I18N.lang === 'en' ? {} : GLOBAL.get('tr_' + I18N.lang, {});
  document.documentElement.lang = I18N.lang;
  document.documentElement.dir = RTL_LANGS.has(I18N.lang) ? 'rtl' : 'ltr';
}
function saveTranslations() {
  clearTimeout(I18N.saveTimer);
  I18N.saveTimer = setTimeout(() => {
    const keys = Object.keys(I18N.cache);
    if (keys.length > 4000) { const keep = {}; keys.slice(-2500).forEach(k => { keep[k] = I18N.cache[k]; }); I18N.cache = keep; }
    GLOBAL.set('tr_' + I18N.lang, I18N.cache);
  }, 600);
}

/** Calls Google Translate for many texts at once. */
async function googleTranslate(texts, tl) {
  const url = 'https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=' + encodeURIComponent(tl) +
    texts.map(t => '&q=' + encodeURIComponent(t)).join('');
  const res = await fetch(url);
  if (!res.ok) throw new Error('Translate ' + res.status);
  const data = await res.json();
  const arr = typeof data === 'string' ? [data] : data;
  return arr.map(x => (Array.isArray(x) ? x[0] : x));
}

/** Makes sure all texts are in the cache (missing ones are fetched in batches). */
async function translateMany(texts) {
  if (I18N.lang === 'en') return;
  const need = [...new Set(texts)].filter(t => !(t in I18N.cache));
  const batches = [];
  let cur = [], len = 0;
  for (const t of need) {
    const l = encodeURIComponent(t).length + 3;
    if (cur.length && (len + l > 6000 || cur.length >= 80)) { batches.push(cur); cur = []; len = 0; }
    cur.push(t); len += l;
  }
  if (cur.length) batches.push(cur);
  await Promise.all(batches.map(async batch => {
    try {
      const out = await googleTranslate(batch, I18N.lang);
      batch.forEach((t, i) => { if (typeof out[i] === 'string' && out[i]) I18N.cache[t] = out[i]; });
    } catch {
      if (!I18N.failedOnce) { I18N.failedOnce = true; toast('🌐 Translation needs the internet. Showing English for now.', 5000); }
    }
  }));
  saveTranslations();
}

async function translateText(text, lang = currentLang()) {
  if (lang === 'en' || !text) return text;
  if (!(text in I18N.cache)) await translateMany([text]);
  return I18N.cache[text] || text;
}

/* Walks the page and swaps English text for the chosen language. User data (names, numbers)
   is inside .notranslate and is never changed. */
const NO_TR = '.notranslate, script, style, textarea, svg, #toast-skip';
const TR_ATTRS = ['placeholder', 'aria-label', 'title'];
function applyNode(n) {
  const tr = I18N.cache[n.__en.trim()];
  if (!tr) return;
  const lead = n.__en.match(/^\s*/)[0], trail = n.__en.match(/\s*$/)[0];
  n.__tr = lead + tr + trail;
  n.nodeValue = n.__tr;
}
function translateDom(root) {
  if (I18N.lang === 'en' || !root) return;
  const el = root.nodeType === 1 ? root : root.parentElement;
  if (!el || el.closest(NO_TR)) return;
  const waiting = [], missing = new Set(), attrWaiting = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.__tr !== undefined && n.nodeValue === n.__tr) continue; // already translated
    const p = n.parentElement;
    if (!p || p.closest(NO_TR)) continue;
    const key = n.nodeValue.trim();
    if (!/[A-Za-z]{2,}/.test(key)) continue;
    n.__en = n.nodeValue;
    if (key in I18N.cache) applyNode(n); else { missing.add(key); waiting.push(n); }
  }
  const attrEls = [el, ...el.querySelectorAll(TR_ATTRS.map(a => `[${a}]`).join(','))];
  for (const e of attrEls) {
    if (e.closest(NO_TR)) continue;
    for (const a of TR_ATTRS) {
      const v = e.getAttribute(a);
      if (!v || !/[A-Za-z]{2,}/.test(v)) continue;
      e.__enAttr = e.__enAttr || {};
      if (e.__enAttr[a] !== undefined && I18N.cache[e.__enAttr[a]] === v) continue;
      e.__enAttr[a] = v;
      if (v in I18N.cache) e.setAttribute(a, I18N.cache[v]); else { missing.add(v); attrWaiting.push([e, a, v]); }
    }
  }
  if (!missing.size) return;
  translateMany([...missing]).then(() => {
    for (const n of waiting) if (n.isConnected && n.nodeValue === n.__en) applyNode(n);
    for (const [e, a, v] of attrWaiting) if (e.isConnected && e.getAttribute(a) === v && I18N.cache[v]) e.setAttribute(a, I18N.cache[v]);
  });
}

/* Translate whatever the app adds to the page, before it is painted when the words are known. */
const trRoots = new Set();
let trQueued = false;
const trObserver = new MutationObserver(muts => {
  if (I18N.lang === 'en') return;
  for (const m of muts) for (const n of m.addedNodes) trRoots.add(n);
  if (trQueued) return;
  trQueued = true;
  queueMicrotask(() => {
    trQueued = false;
    const roots = [...trRoots];
    trRoots.clear();
    for (const r of roots) if (r.isConnected) translateDom(r);
  });
});

/** Picks a phone voice for a language: its own, else a same-script fallback, else none. */
function findVoice(code) {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices();
  const match = tag => {
    const t = tag.toLowerCase(), base = t.split('-')[0];
    return voices.find(v => v.lang.toLowerCase().replace('_', '-') === t) ||
      voices.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === base);
  };
  const own = match(speechTag(code));
  if (own) return { voice: own, tag: speechTag(code) };
  const fb = langInfo(code)?.[4];
  if (fb) { const v = match(speechTag(fb)); if (v) return { voice: v, tag: speechTag(fb) }; }
  return null;
}

function setLang(code) {
  GLOBAL.set('lastLang', code); // also used on the login screen
  if (SESSION) { S.settings.lang = code; saveSettings(); }
  location.reload(); // simplest way to redraw every screen in the new language
}

/** Old versions kept the language in a Google cookie; move it into Settings once. */
function migrateLangCookie() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/);
  if (m && !S.settings.lang) { S.settings.lang = decodeURIComponent(m[1]); saveSettings(); }
  const gone = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  document.cookie = `googtrans=; ${gone}`;
  document.cookie = `googtrans=; ${gone}; domain=${location.hostname}`;
  // A link like ?lang=hi opens the app in that language.
  const q = new URLSearchParams(location.search).get('lang');
  if (q && (langInfo(q) || ALL_LANGS.some(l => l[0] === q))) {
    S.settings.lang = q;
    saveSettings();
    history.replaceState(null, '', location.pathname + location.hash);
  }
}

/* ---------- speaking ---------- */
const Voice = {
  seq: 0,
  async say(text, { force = false } = {}) {
    if (!('speechSynthesis' in window) || (!S.settings.voice && !force)) return;
    const id = ++this.seq;
    const lang = currentLang();
    // If the phone has no voice that can read this language, speak in English instead of garbled sound.
    const found = lang === 'en' ? null : findVoice(lang);
    const out = found ? await translateText(text, lang) : text;
    if (id !== this.seq) return; // a newer sentence replaced this one
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(out);
    if (found) { u.voice = found.voice; u.lang = found.tag; }
    else { u.lang = 'en-IN'; const en = findVoice('en'); if (en) u.voice = en.voice; }
    u.rate = S.settings.slow ? 0.85 : 1;
    speechSynthesis.speak(u);
  },
  stop() { this.seq++; if ('speechSynthesis' in window) speechSynthesis.cancel(); },
};

function toggleVoice() {
  S.settings.voice = !S.settings.voice;
  saveSettings();
  if (S.settings.voice) Voice.say('Voice is on.'); else Voice.stop();
  toast(S.settings.voice ? '🔊 Voice is on' : '🔇 Voice is off');
  render();
}

/* ---------- alarm sound (Web Audio) ---------- */
const Beeper = {
  ctx: null,
  unlock() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch { /* no audio */ }
  },
  ring() {
    this.unlock();
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + 0.05;
    for (let i = 0; i < 8; i++) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = [1047, 784, 1319, 784][i % 4];
      const s = t + i * 0.2;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.6, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.18);
      o.connect(g); g.connect(c.destination);
      o.start(s); o.stop(s + 0.2);
    }
  },
};
document.addEventListener('pointerdown', () => Beeper.unlock(), { passive: true });

/* ---------- medicines taken, history & streak ---------- */
function takenToday() {
  const t = LS.get('taken', null);
  return t && t.date === todayKey() ? t.keys : [];
}
const isTaken = (id, time) => takenToday().includes(id + '@' + time);
function setTaken(id, time, value) {
  const keys = takenToday().filter(k => k !== id + '@' + time);
  if (value) keys.push(id + '@' + time);
  LS.set('taken', { date: todayKey(), keys });
  const doses = todayDoses();
  const history = LS.get('history', {});
  history[todayKey()] = { taken: doses.filter(d => d.taken).length, total: doses.length };
  LS.set('history', history);
}
function todayDoses() {
  return S.medicines
    .flatMap(m => m.times.map(time => ({ med: m, time, taken: isTaken(m.id, time) })))
    .sort((a, b) => a.time.localeCompare(b.time));
}
function streak() {
  const h = LS.get('history', {});
  const done = k => h[k] && h[k].total > 0 && h[k].taken >= h[k].total;
  let n = done(todayKey()) ? 1 : 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    d.setDate(d.getDate() - 1);
    if (done(dayKey(d))) n++; else break;
  }
  return n;
}
const upcomingAppts = () => S.appointments.filter(a => a.at >= Date.now() - 30 * 60000).sort((a, b) => a.at - b.at);
const pastAppts = () => S.appointments.filter(a => a.at < Date.now() - 30 * 60000).sort((a, b) => b.at - a.at);
const findDoctor = name => S.doctors.find(d => d.name.trim().toLowerCase() === String(name).trim().toLowerCase());
const sosRecipients = () => { const marked = S.contacts.filter(c => c.sos); return marked.length ? marked : S.contacts; };
const emptyMeds = () => S.medicines.filter(m => m.empty);
const blinkitUrl = name => 'https://blinkit.com/s/?q=' + encodeURIComponent(name);

/** "Medicine finished": remember it, then offer to order it on Blinkit straight away. */
function markEmpty(m) {
  m.empty = Date.now();
  save('medicines');
  render();
  orderSheet(m);
}
function orderSheet(m) {
  const other = SERVICES.slice(1, 4);
  openSheet(`
    <h2>🛵 ${nt(m.name)} is finished</h2>
    <p class="big-text">Would you like to order it now on Blinkit?</p>
    ${m.dose ? `<p class="muted">Your dosage: ${nt(m.dose)}</p>` : ''}
    <a class="btn yellow xl" href="${esc(blinkitUrl(m.name))}" target="_blank" rel="noopener" data-ordered="${esc(m.id)}">🛵 Yes, order on Blinkit</a>
    <p class="hint">Or order from another shop:</p>
    <div class="row">${other.map(s => `<a class="btn ghost" href="${esc(s.search(m.name))}" target="_blank" rel="noopener" data-ordered="${esc(m.id)}">${s.emoji} ${nt(s.name)}</a>`).join('')}</div>
    <button class="btn ghost" data-act="sheet-close">Not now</button>`);
  Voice.say(`Your ${m.name} is finished. Would you like to order it now on Blinkit? Tap the yellow button.`);
}

const Speech = {
  medicines() {
    const doses = todayDoses();
    if (!doses.length) return 'You have not added any medicines yet.';
    const left = doses.filter(d => !d.taken);
    if (!left.length) return 'Well done. You have taken all your medicines for today.';
    return `You have ${left.length} medicine${left.length > 1 ? 's' : ''} left today. ` +
      left.map(d => `${d.med.name}${d.med.dose ? ', ' + d.med.dose : ''}, at ${fmtTime(d.time)}`).join('. ') + '.';
  },
  appointments() {
    const next = upcomingAppts()[0];
    return next ? `Your next appointment is with ${next.doctor}, on ${spokenDateTime(next.at)}.` : 'You have no upcoming doctor appointments.';
  },
  all() { return this.medicines() + ' ' + this.appointments(); },
};

/* ---------- listening (voice commands) ---------- */
function listen(prompt, onText) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    toast('Voice input is not supported in this browser. Please use Chrome.');
    Voice.say('Sorry, voice input does not work in this browser.');
    return;
  }
  Voice.stop();
  const code = currentLang();
  const tags = [speechTag(code), langInfo(code)?.[4] && speechTag(langInfo(code)[4]), 'en-IN'].filter(Boolean);
  const attempt = i => {
    const r = new Rec();
    r.lang = tags[i];
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = e => { hideToast(); onText(e.results[0][0].transcript); };
    r.onerror = e => {
      // Some languages are not supported for listening; try the related language, then English.
      if ((e.error === 'language-not-supported' || e.error === 'bad-grammar') && i + 1 < tags.length) return attempt(i + 1);
      toast(e.error === 'not-allowed' ? 'Please allow the microphone to use voice.' : 'Sorry, I did not hear you. Please try again.');
    };
    try { r.start(); toast('🎤 Listening… ' + prompt, 8000); } catch { toast('Voice input is busy. Please try again.'); }
  };
  attempt(0);
}

function handleVoice(raw) {
  const t = raw.toLowerCase().trim();
  const has = key => KW[key].some(w => t.includes(w));
  if (has('sos')) { go('sos'); startSos(); return; }
  if (t.startsWith('call ') || t.includes(' call ')) { callByName(t.split('call ').pop().trim()); return; }
  if (has('call')) { callByName(t); return; }
  if (has('read')) return Voice.say(Speech.all());
  if (has('delivery')) return go('delivery', true);
  if (has('medicine')) return go('medicine', true);
  if (has('doctor')) return go('doctor', true);
  if (has('family')) return go('family', true);
  if (has('settings')) return go('settings', true);
  if (has('home')) return go('home');
  if (has('help')) return Voice.say(SCREENS[screen].help + ' ' + COMMANDS_HELP);
  Voice.say(`Sorry, I did not understand. ${COMMANDS_HELP}`);
}

function callByName(spoken) {
  const name = spoken.replace(/^my /, '').trim();
  if (!name) return Voice.say('Who should I call? Say call, and then a name.');
  const lc = s => (s || '').toLowerCase();
  const c = S.contacts.find(x => lc(x.name) === name || lc(x.relation) === name)
    || S.contacts.find(x => lc(x.name).includes(name) || name.includes(lc(x.name)))
    || S.contacts.find(x => x.relation && name.includes(lc(x.relation)));
  const d = !c && S.doctors.find(x => x.phone && (lc(x.name).includes(name) || name.includes(lc(x.name))));
  const who = c || d;
  if (!who) return Voice.say('I could not find that person in your contacts.');
  Voice.say('Calling ' + who.name);
  setTimeout(() => { location.href = 'tel:' + cleanPhone(who.phone); }, 800);
}

/* ---------- notifications ---------- */
async function notify(title, body, hash) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const lang = currentLang();
  [title, body] = [await translateText(title, lang), await translateText(body, lang)];
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    const opts = { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: title, requireInteraction: true, vibrate: [400, 200, 400], data: { hash } };
    if (reg) await reg.showNotification(title, opts); else new Notification(title, { body });
  } catch { /* notifications not available */ }
}
async function askNotifications() {
  if (!('Notification' in window)) { toast('This browser cannot show notifications.'); return; }
  const p = await Notification.requestPermission();
  toast(p === 'granted' ? 'Reminders turned on ✓' : 'Notifications are blocked. You can allow them in browser settings.');
  render();
}

/* ---------- medicine alarm ---------- */
const alarm = { queue: [], current: null, loop: null, cycles: 0 };

function queueAlarm(d) {
  const key = d.med.id + '@' + d.time;
  if (alarm.current && alarm.current.med.id + '@' + alarm.current.time === key) return;
  if (alarm.queue.some(x => x.med.id + '@' + x.time === key)) return;
  alarm.queue.push(d);
  if (!alarm.current) nextAlarm();
}

function nextAlarm() {
  stopAlarmSound();
  alarm.current = alarm.queue.shift() || null;
  const box = $('#alarm');
  if (!alarm.current) { box.hidden = true; box.innerHTML = ''; return; }
  const d = alarm.current;
  box.innerHTML = `
    <div class="alarm-inner">
      <p class="alarm-kicker">⏰ Medicine time · ${fmtTime(d.time)}</p>
      <div class="alarm-pill">${d.med.photo ? `<img src="${d.med.photo}" alt="">` : '💊'}</div>
      <h2 class="alarm-name">${nt(d.med.name)}</h2>
      ${d.med.dose ? `<p class="alarm-dose">${nt(d.med.dose)}</p>` : ''}
      ${d.med.empty ? `<a class="btn yellow" href="${esc(blinkitUrl(d.med.name))}" target="_blank" rel="noopener" data-ordered="${esc(d.med.id)}">⚠️ Finished — 🛵 Order on Blinkit</a>` : ''}
      <button class="btn green xl" data-act="alarm-taken">✅ I took it</button>
      <button class="btn amber" data-act="alarm-snooze">⏰ Remind me in ${SNOOZE_MIN} minutes</button>
      <button class="btn glass" data-act="alarm-close">Close</button>
    </div>`;
  box.hidden = false;
  alarm.cycles = 0;
  const cycle = () => {
    if (++alarm.cycles > ALARM_MAX_CYCLES) { stopAlarmSound(); return; }
    if (S.settings.alarm) Beeper.ring();
    if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500]);
    setTimeout(() => {
      if (alarm.current === d) Voice.say(`Medicine time. Please take ${d.med.name}. ${d.med.dose ? 'Dose: ' + d.med.dose + '.' : ''}`);
    }, S.settings.alarm ? 1800 : 0);
  };
  cycle();
  alarm.loop = setInterval(cycle, ALARM_REPEAT_MS);
}

function stopAlarmSound() {
  clearInterval(alarm.loop);
  alarm.loop = null;
  if (navigator.vibrate) navigator.vibrate(0);
  Voice.stop();
}

function testAlarm() {
  queueAlarm({ med: { id: 'test', name: 'Test medicine', dose: '1 tablet after food', times: [] }, time: nowHHMM(), taken: false, test: true });
}

/* ---------- reminders (checked every 20 s while the app is open) ---------- */
function checkReminders() {
  if (!SESSION) return; // nobody logged in yet
  let fired = LS.get('fired', { date: todayKey(), keys: [] });
  if (fired.date !== todayKey()) fired = { date: todayKey(), keys: [] };
  const snooze = LS.get('snooze', {});
  const firedAppt = LS.get('firedAppt', []);
  const nowMin = minutesOf(nowHHMM());
  const now = Date.now();
  let changed = false;

  for (const d of todayDoses()) {
    const key = d.med.id + '@' + d.time;
    const late = nowMin - minutesOf(d.time);
    const snoozedUntil = snooze[key] || 0;
    const due = !d.taken && late >= 0 && late <= 180 && !fired.keys.includes(key) && snoozedUntil <= now;
    if (due) {
      fired.keys.push(key);
      delete snooze[key];
      changed = true;
      notify('💊 Time for ' + d.med.name, `Please take ${d.med.name}${d.med.dose ? ' — ' + d.med.dose : ''} (${fmtTime(d.time)}).`, '#medicine');
      queueAlarm(d);
    }
  }

  for (const a of S.appointments) {
    for (const off of APPT_OFFSETS) {
      const key = a.id + '@' + off;
      if (now >= a.at - off * 60000 && now < a.at && !firedAppt.includes(key)) {
        firedAppt.push(key);
        changed = true;
        const when = off >= 24 * 60 ? 'tomorrow' : 'in one hour';
        notify('🩺 Doctor appointment', `You have an appointment with ${a.doctor} ${when}, on ${fmtDateTime(a.at)}.`, '#doctor');
        Voice.say(`Reminder. You have an appointment with ${a.doctor} ${when}.`);
        toast(`🩺 Appointment with ${a.doctor} ${when}`, 8000);
      }
    }
  }

  if (changed) {
    LS.set('fired', fired);
    LS.set('snooze', snooze);
    LS.set('firedAppt', firedAppt.slice(-200));
    if (screen === 'home' || screen === 'medicine') render();
  }
}

function snoozeDose(d) {
  const key = d.med.id + '@' + d.time;
  const fired = LS.get('fired', { date: todayKey(), keys: [] });
  fired.keys = fired.keys.filter(k => k !== key);
  LS.set('fired', fired);
  const snooze = LS.get('snooze', {});
  snooze[key] = Date.now() + SNOOZE_MIN * 60000;
  LS.set('snooze', snooze);
}

/* ---------- celebrating & telling family ---------- */
function confetti() {
  if (reducedMotion()) return;
  const c = $('#confetti');
  const x = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight; c.hidden = false;
  const colors = ['#FF5252', '#FFD740', '#69F0AE', '#40C4FF', '#E040FB', '#FF6E40', '#B2FF59'];
  const parts = Array.from({ length: 160 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 6,
    r: Math.random() * 7 + 5, c: pick(colors), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
  }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.vy += 0.4; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
      x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6); x.restore();
    }
    if (++f < 160) requestAnimationFrame(tick); else { x.clearRect(0, 0, c.width, c.height); c.hidden = true; }
  })();
}

function celebrate(med, { family = true } = {}) {
  confetti();
  const doses = todayDoses();
  const allDone = doses.length && doses.every(d => d.taken);
  const s = streak();
  if (allDone) {
    toast(`🎉 All medicines done today!${s > 1 ? ` 🔥 ${s}-day streak!` : ''}`, 5000);
    Voice.say(`Excellent! You have taken all your medicines for today.${s > 1 ? ` That is ${s} days in a row!` : ''}`);
  } else {
    const p = pick(PRAISE);
    toast(`${p} ${med.name} marked as taken.`, 4000);
    Voice.say(`${p.replace(/[^\p{L}\p{N}\s!.,]/gu, '')} ${med.name} is marked as taken.`);
  }
  if (family) setTimeout(() => tellFamily(med), 1400);
}

function tellFamily(med) {
  if (!S.settings.tellFamily) return;
  const people = S.contacts.filter(c => c.medAlerts !== false);
  if (!people.length) return;
  const who = S.settings.name ? `${S.settings.name} has` : 'I have';
  const msg = `✅ ${who} taken ${med.name}${med.dose ? ' (' + med.dose + ')' : ''} at ${fmtTime(nowHHMM())} today. 💊\n— Care Companion`;
  openSheet(`
    <h2>📤 Tell your family?</h2>
    <p>Send a "medicine taken" message on WhatsApp.</p>
    ${people.map(p => `<a class="btn wa" href="${esc(waLink(p.phone, msg))}" target="_blank" rel="noopener" data-sent>🟢 WhatsApp ${nt(p.name)}</a>`).join('')}
    ${people.length > 1 ? `<button class="btn ghost" data-act="share-text" data-text="${esc(msg)}">📤 Send to several chats at once</button>` : ''}
    <button class="btn ghost" data-act="sheet-close">Not now</button>`);
}

/* ---------- bottom sheet ---------- */
function openSheet(html) {
  const sh = $('#sheet');
  $('.sheet-panel', sh).innerHTML = `<div class="grip"></div>${html}`;
  sh.hidden = false;
}
const closeSheet = () => { $('#sheet').hidden = true; };

function langSheet() {
  const cur = currentLang();
  const btn = ([code, native, english]) => `
    <button class="lang ${code === cur ? 'on' : ''}" data-act="lang" data-code="${esc(code)}" data-names="${esc((native + ' ' + english + ' ' + code).toLowerCase())}">
      <span class="lang-native">${esc(native)}</span>${native !== english ? `<span class="lang-en">${esc(english)}</span>` : ''}
    </button>`;
  const shown = new Set(LANGS.map(l => l[0]));
  const rest = ALL_LANGS.filter(([code]) => !shown.has(code)).map(([code, name]) => [code, name, name]);
  openSheet(`
    <div class="notranslate lang-sheet">
      <h2>🌐 Choose language · भाषा चुनें</h2>
      <p class="hint">Now: <b>${esc(langName(cur))}</b></p>
      ${cur !== 'en' ? '<button class="btn ghost" data-act="lang" data-code="en">↩ Back to English</button>' : ''}
      <input type="search" id="langSearch" placeholder="🔍 Search language…" autocomplete="off">
      <h3 class="lang-head">🇮🇳 Indian languages</h3>
      <div class="lang-grid">${INDIAN_LANGS.map(btn).join('')}</div>
      <h3 class="lang-head">🌍 Popular world languages</h3>
      <div class="lang-grid">${WORLD_LANGS.map(btn).join('')}</div>
      <details id="allLangs">
        <summary class="lang-head">🗺️ All ${ALL_LANGS.length} languages (A–Z)</summary>
        <div class="lang-grid small">${rest.map(btn).join('')}</div>
      </details>
      <p class="hint">Bodo and Kashmiri are not available in Google Translate yet.</p>
      <button class="btn ghost" data-act="sheet-close">Close</button>
    </div>`);
}
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });

function quickSheet() {
  openSheet(`
    <h2>⚡ Quick help</h2>
    <div class="quick-grid">
      <a class="qtile q-red" href="tel:${esc(cleanPhone(S.settings.ambulance))}"><span class="e">🚑</span>Ambulance<small>${nt(S.settings.ambulance)}</small></a>
      <a class="qtile q-rose" href="tel:${esc(cleanPhone(S.settings.emergency))}"><span class="e">🆘</span>Emergency<small>${nt(S.settings.emergency)}</small></a>
      <a class="qtile q-yellow" href="https://blinkit.com" target="_blank" rel="noopener"><span class="e">🛵</span><span class="notranslate">Blinkit</span><small>Medicines fast</small></a>
      <a class="qtile q-amber" href="https://blinkit.com" target="_blank" rel="noopener"><span class="e">🚨</span>Blinkit Ambulance<small>In the Blinkit app</small></a>
      <a class="qtile q-teal" href="https://www.1mg.com" target="_blank" rel="noopener"><span class="e">💊</span><span class="notranslate">Tata 1mg</span></a>
      <a class="qtile q-blue" href="https://pharmeasy.in" target="_blank" rel="noopener"><span class="e">💙</span><span class="notranslate">PharmEasy</span></a>
      <a class="qtile q-green" href="https://www.apollopharmacy.in" target="_blank" rel="noopener"><span class="e">🏥</span><span class="notranslate">Apollo 24|7</span></a>
      <a class="qtile q-lime" href="https://www.netmeds.com" target="_blank" rel="noopener"><span class="e">🟢</span><span class="notranslate">Netmeds</span></a>
      <a class="qtile q-indigo" href="${mapUrl('hospital near me')}" target="_blank" rel="noopener"><span class="e">🏨</span>Nearest hospital</a>
      <a class="qtile q-purple" href="${mapUrl('pharmacy near me')}" target="_blank" rel="noopener"><span class="e">📍</span>Nearest pharmacy</a>
    </div>
    <p class="hint">Blinkit Ambulance is available in selected cities and is booked inside the Blinkit app.</p>
    <button class="btn ghost" data-act="sheet-close">Close</button>`);
  Voice.say('Quick help. Tap ambulance to call an ambulance, or Blinkit to order medicines.');
}

/* ---------- SOS ---------- */
const sos = { count: null, timer: null, status: '', busy: false, ready: false, message: '', loc: null, sent: {} };

function startSos() {
  if (sos.busy || sos.count !== null) return;
  if (!S.contacts.length) {
    sos.status = 'Please add your emergency contacts first.';
    Voice.say(sos.status);
    render();
    return;
  }
  Object.assign(sos, { status: '', ready: false, sent: {}, count: 5 });
  sos.locPromise = getLocation(); // start finding location during the countdown
  Voice.say('Sending emergency alert in 5 seconds. Press cancel to stop.');
  render();
  sos.timer = setInterval(() => {
    sos.count--;
    if (sos.count <= 0) { clearInterval(sos.timer); sos.count = null; prepareSos(); }
    if (screen === 'sos') render();
  }, 1000);
}

function cancelSos() {
  clearInterval(sos.timer);
  sos.count = null;
  sos.status = 'Cancelled. No alert was sent.';
  Voice.say(sos.status);
  render();
}

function getLocation() {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(p => resolve(p.coords), () => resolve(null),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
  });
}

async function prepareSos() {
  sos.busy = true;
  sos.status = 'Finding your location…';
  render();
  const loc = await sos.locPromise;
  const who = S.settings.name || 'Your family member';
  sos.message = `🚨 EMERGENCY SOS! ${who} needs help urgently.` +
    (loc ? `\n📍 Location: https://maps.google.com/?q=${loc.latitude.toFixed(6)},${loc.longitude.toFixed(6)}` : '\n(Location not available.)') +
    '\n— Sent from Care Companion';
  Object.assign(sos, { busy: false, ready: true });
  const first = sosRecipients()[0];
  sos.status = 'WhatsApp is opening with your alert. Press Send. Then send it to the others below.';
  render();
  // Try to open WhatsApp straight away. If the browser blocks it, the big green buttons are there.
  window.open(waLink(first.phone, sos.message), '_blank', 'noopener');
  sos.sent[first.id] = true;
  render();
  Voice.say('Your alert is ready on WhatsApp. Press send. Then tap the green buttons to send it to everyone.');
}

async function shareText(text) {
  if (navigator.share) {
    try { await navigator.share({ text }); } catch { /* closed */ }
  } else {
    try { await navigator.clipboard.writeText(text); toast('Message copied. Paste it in WhatsApp.'); } catch { toast('Sharing is not available here.'); }
  }
}

/* ---------- camera: read the medicine name ---------- */
let tessLoading = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  return tessLoading ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    s.onload = res;
    s.onerror = () => { tessLoading = null; rej(new Error('Could not load the reader')); };
    document.head.append(s);
  });
}
function loadImage(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
function scaledCanvas(img, max) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const STOP_WORDS = new Set(['tablet', 'tablets', 'capsule', 'capsules', 'strip', 'each', 'contains', 'film', 'coated', 'usp', 'bp', 'ip', 'mfd', 'exp', 'batch', 'mrp', 'rs', 'incl', 'taxes', 'store', 'below', 'keep', 'reach', 'children', 'dosage', 'directed', 'physician', 'schedule', 'drug', 'prescription', 'only', 'manufactured', 'marketed', 'ltd', 'limited', 'pvt', 'warning', 'the', 'and', 'for', 'use', 'of', 'by', 'with']);
/** Picks likely medicine names. The brand name is usually the biggest text on the pack,
    so word height (from the reader) counts the most. */
function nameCandidates(text, words = []) {
  const height = new Map();
  for (const w of words) {
    const t = (w.text || '').replace(/[^A-Za-z\-]/g, '').toLowerCase();
    const h = w.bbox ? w.bbox.y1 - w.bbox.y0 : 0;
    if (t.length >= 3 && h > (height.get(t) || 0)) height.set(t, h);
  }
  const maxH = Math.max(1, ...height.values());
  const sizeBonus = s => 6 * ((height.get(s.toLowerCase()) || 0) / maxH);
  const lines = text.split(/\n+/).map(s => s.replace(/[^\p{L}\p{N}\s\-+.%]/gu, ' ').replace(/\s+/g, ' ').trim());
  const scored = new Map();
  const add = (s, score) => {
    if (s.length < 3 || s.length > 40 || !/[A-Za-z]{3,}/.test(s)) return;
    const k = s.toLowerCase();
    const prev = scored.get(k);
    if (!prev || score > prev.score) scored.set(k, { text: prev?.text || s, score });
  };
  for (const line of lines) {
    const words = line.split(' ').filter(w => /^[A-Za-z][A-Za-z\-]{2,}$/.test(w) && !STOP_WORDS.has(w.toLowerCase()));
    for (const w of words) {
      const caps = w === w.toUpperCase() ? 2 : /^[A-Z]/.test(w) ? 1 : 0;
      add(w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(), 2 + caps + Math.min(w.length, 10) / 5 + sizeBonus(w));
    }
    const letters = (line.match(/[A-Za-z]/g) || []).length;
    if (line.split(' ').length <= 4 && letters / Math.max(line.length, 1) > 0.6) add(line, 1.5 + letters / 10);
  }
  return [...scored.values()].sort((a, b) => b.score - a.score).slice(0, 9).map(e => e.text);
}
const doseCandidates = text => [...new Set((text.match(/\d+(?:\.\d+)?\s?(?:mg|mcg|µg|g|ml|iu|%)\b/gi) || []).map(s => s.replace(/\s+/g, ' ')))].slice(0, 4);

/** On computers, shows the live webcam with a "Take photo" button.
    Resolves to a File, null (cancelled) or 'file' (use the file picker instead). */
function captureFromWebcam() {
  return new Promise(async resolve => {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    } catch {
      toast('📷 No camera found or camera not allowed. Please choose a photo instead.', 5000);
      resolve('file');
      return;
    }
    const d = $('#camDlg');
    d.innerHTML = `
      <h2>📷 Hold the medicine name up to the camera</h2>
      <video autoplay playsinline muted></video>
      <button type="button" class="btn grad-purple xl" data-cam="snap">📸 Take photo</button>
      <div class="row">
        <button type="button" class="btn ghost" data-cam="file">📁 Choose a photo</button>
        <button type="button" class="btn ghost" data-cam="cancel">Cancel</button>
      </div>`;
    const video = $('video', d);
    video.srcObject = stream;
    const finish = result => {
      stream.getTracks().forEach(t => t.stop());
      d.onclick = null; d.oncancel = null;
      if (d.open) d.close();
      resolve(result);
    };
    d.oncancel = () => finish(null);
    d.onclick = e => {
      const b = e.target.closest('[data-cam]');
      if (!b) return;
      if (b.dataset.cam === 'cancel') return finish(null);
      if (b.dataset.cam === 'file') return finish('file');
      if (!video.videoWidth) return;
      const c = document.createElement('canvas');
      c.width = video.videoWidth; c.height = video.videoHeight;
      c.getContext('2d').drawImage(video, 0, 0);
      c.toBlob(blob => finish(blob ? new File([blob], 'camera.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', 0.92);
    };
    d.showModal();
    Voice.say('Hold the medicine name up to the camera, then press Take photo.');
  });
}

/** Phones open their own camera through the file input; computers get the live webcam view. */
async function pickPhoto(input, onFile) {
  const isPhone = matchMedia('(pointer: coarse)').matches;
  input.onchange = () => { const f = input.files[0]; input.value = ''; if (f) onFile(f); };
  if (isPhone || !navigator.mediaDevices?.getUserMedia) { input.click(); return; }
  const r = await captureFromWebcam();
  if (r === 'file') input.click();
  else if (r) onFile(r);
}

/* ---------- Google Lens ----------
   Google Lens has no way for other apps to send it a photo, so:
   - laptop: the medicine photo is copied, Lens opens in the browser, and you press Ctrl+V there;
   - phone:  the Google app's Lens camera opens (or the Lens website).
   Then you copy the medicine name in Lens and press "Paste name" back in the app. */
const LENS_URL = 'https://lens.google.com/';
const isAndroid = () => /Android/i.test(navigator.userAgent);

/** Copies a photo to the clipboard as PNG (the only image type browsers allow there). */
async function copyImageToClipboard(file) {
  if (!navigator.clipboard?.write || !window.ClipboardItem) return false;
  try {
    const img = await loadImage(file);
    const png = await new Promise(r => scaledCanvas(img, 1600).toBlob(r, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
    return true;
  } catch { return false; }
}

async function openGoogleLens(photoFile) {
  if (matchMedia('(pointer: coarse)').matches) {
    // Phone: the Google app's Lens camera; falls back to the Lens website.
    const url = isAndroid()
      ? 'intent://lens/#Intent;scheme=googleapp;package=com.google.android.googlequicksearchbox;S.browser_fallback_url=' + encodeURIComponent(LENS_URL) + ';end'
      : isIOS() ? 'googleapp://lens' : LENS_URL;
    window.open(url, '_blank');
    toast('🔍 Point Google Lens at the medicine name. Press and hold the name, tap Copy, then come back here — the name fills in on its own.', 10000);
    Voice.say('Point Google Lens at the medicine name. Press and hold the name and copy it. Then come back here, and I will fill it in.');
    return;
  }
  const copied = photoFile ? await copyImageToClipboard(photoFile) : false;
  window.open(LENS_URL, '_blank', 'noopener');
  toast(copied
    ? '🔍 Google Lens is open. Press Ctrl + V there to paste the photo. The app is also reading the name itself — if you copy the name in Lens, it is used when you come back.'
    : '🔍 Google Lens is open. Drag the photo there. The app is also reading the name itself — if you copy the name in Lens, it is used when you come back.', 12000);
  Voice.say(copied
    ? 'Google Lens is open. Press control and V to paste the photo. I am also reading the name myself. If you copy the name in Google Lens, I will use it when you come back.'
    : 'Google Lens is open. Upload the photo there. I am also reading the name myself. If you copy the name in Google Lens, I will use it when you come back.');
}

/** Reads the copied text (the medicine name from Google Lens). Returns '' if nothing usable. */
async function readCopiedName() {
  try {
    const t = (await navigator.clipboard.readText()).trim();
    const line = t.split(/\r?\n/).map(s => s.trim()).find(s => /[A-Za-zऀ-෿]{2,}/.test(s)) || '';
    return line.slice(0, 60);
  } catch { return ''; }
}

/** Reads the photo and shows the names found inside `area`.
    With autoPick, the best name is filled in straight away. Returns { names, doses } or null. */
async function scanPhoto(file, area, { onThumb, onName, autoPick = false, quiet = false }) {
  const say = t => { if (!quiet) Voice.say(t); }; // quiet: Google Lens is open and gives its own spoken help
  let img;
  try { img = await loadImage(file); } catch { area.innerHTML = '<p class="hint">⚠️ Could not open that photo. Please try again.</p>'; return null; }
  onThumb?.(scaledCanvas(img, 240).toDataURL('image/jpeg', 0.7));
  area.innerHTML = `<div class="scan-progress"><div class="spinner"></div><p>🔍 Reading the medicine name… <b id="ocrPct">0%</b></p></div>`;
  say('Reading the medicine name. Please wait.');
  let text = '', words = [];
  try {
    await loadTesseract();
    const worker = await Tesseract.createWorker('eng', 1, {
      logger: m => { if (m.status === 'recognizing text') { const el = $('#ocrPct', area); if (el) el.textContent = Math.round(m.progress * 100) + '%'; } },
    });
    try {
      const { data } = await worker.recognize(scaledCanvas(img, 1600));
      text = data.text || '';
      words = data.words || [];
    } finally { await worker.terminate(); }
  } catch {
    area.innerHTML = '<p class="hint">⚠️ Could not read the photo. Please check the internet connection, or type the name.</p>';
    return null;
  }
  const names = nameCandidates(text, words), doses = doseCandidates(text);
  if (!names.length) {
    area.innerHTML = '<p class="hint">😕 I could not read a name. Try again in good light, close to the name, or type it.</p>';
    say('I could not read the name. Please try again in good light.');
    return null;
  }
  area.innerHTML = `
    <p class="bold">${autoPick ? '✅ Medicine found. Not right? Tap the correct name:' : '👇 Tap the medicine name:'}</p>
    <div class="chips">${names.map((n, i) => `<button type="button" class="chip ${autoPick && i === 0 ? 'on' : ''}" data-pick-name="${esc(n)}">${nt(n)}</button>`).join('')}</div>`;
  area.onclick = e => {
    const n = e.target.closest('[data-pick-name]');
    if (!n) return;
    onName?.(n.dataset.pickName);
    area.querySelectorAll('[data-pick-name]').forEach(b => b.classList.toggle('on', b === n));
  };
  if (autoPick) onName?.(names[0]);
  else say('Done. Please tap the medicine name.');
  return { names, doses };
}

/* ---------- login ---------- */
const auth = { tab: 'login', users: null, picked: '' };
const AUTH_ERRORS = {
  wrong: 'The name or password is not right. Please try again.',
  exists: 'Someone with this name already has an account. Please log in, or choose a different name.',
  name: 'Please type your name (at least 2 letters).',
  password: 'The password needs at least 4 letters or numbers.',
  match: 'The two passwords are not the same. Please type them again.',
  offline: 'Login works when Care Companion is opened from its shortcut on this computer.',
  secure: 'Please open the app from its https:// link to log in.',
  server: 'Something went wrong. Please try again.',
};

/* Where accounts live:
   - opened from the desktop shortcut: the laptop's server keeps them in data\users.json;
   - opened as a website (e.g. GitHub Pages, no server): they are kept on this phone/browser.
   Either way, passwords are stored only as salted PBKDF2-SHA256 hashes (100,000 rounds). */
let accountMode = GLOBAL.get('accountMode', null); // 'server' | 'device' (remembered from last time)

/** Talks to the app's own local server; if there is none, uses accounts kept on this device. */
async function api(path, body) {
  if (accountMode !== 'device') {
    let res = null;
    try {
      res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    } catch { res = null; }
    let data = null;
    if (res) { try { data = await res.json(); } catch { data = null; } }
    if (data && typeof data.ok === 'boolean') { setAccountMode('server'); return data; }
    if (res && res.status !== 404 && res.status !== 405 && res.status !== 501) return { ok: false, error: 'server' };
    setAccountMode('device'); // no login server here (website): keep accounts on this device
  }
  return deviceApi(path, body || {});
}
function setAccountMode(m) {
  if (accountMode === m) return;
  accountMode = m;
  GLOBAL.set('accountMode', m);
  if (screen === 'login') render();
}

const PW_ITERATIONS = 100000;
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function hashPassword(password, saltBytes, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations }, key, 256);
  return b64(bits);
}
function sameText(a, b) { // compare without leaking how close a guess was
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const deviceUsers = () => GLOBAL.get('accounts', []);
const findDeviceUser = (users, name) => users.find(u => u.name.trim().toLowerCase() === name.trim().toLowerCase());

/** Same answers as the laptop server, but the accounts are stored in this browser. */
async function deviceApi(path, body) {
  if (!crypto?.subtle) return { ok: false, error: 'secure' };
  const users = deviceUsers();
  const name = String(body.name || '').replace(/\s+/g, ' ').trim();
  const check = async (u, pw) => u && sameText(await hashPassword(String(pw || ''), unb64(u.salt), u.iterations), u.hash);
  switch (path) {
    case '/api/users':
      return { ok: true, users: users.map(u => u.name) };
    case '/api/register': {
      const pw = String(body.password || '');
      if (name.length < 2 || name.length > 40) return { ok: false, error: 'name' };
      if (pw.length < 4 || pw.length > 100) return { ok: false, error: 'password' };
      if (findDeviceUser(users, name)) return { ok: false, error: 'exists' };
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const user = { id: uid().slice(0, 12), name, salt: b64(salt), hash: await hashPassword(pw, salt, PW_ITERATIONS), iterations: PW_ITERATIONS, created: new Date().toISOString() };
      users.push(user);
      if (!GLOBAL.set('accounts', users)) return { ok: false, error: 'server' };
      return { ok: true, user: { id: user.id, name: user.name } };
    }
    case '/api/login': {
      const u = findDeviceUser(users, name);
      if (await check(u, body.password)) return { ok: true, user: { id: u.id, name: u.name } };
      await sleep(700); // slows down guessing
      return { ok: false, error: 'wrong' };
    }
    case '/api/change-password': {
      const u = findDeviceUser(users, name);
      if (!(await check(u, body.oldPassword))) { await sleep(700); return { ok: false, error: 'wrong' }; }
      const n = String(body.newPassword || '');
      if (n.length < 4 || n.length > 100) return { ok: false, error: 'password' };
      const salt = crypto.getRandomValues(new Uint8Array(16));
      Object.assign(u, { salt: b64(salt), hash: await hashPassword(n, salt, PW_ITERATIONS), iterations: PW_ITERATIONS });
      GLOBAL.set('accounts', users);
      return { ok: true };
    }
    default:
      return { ok: false, error: 'server' };
  }
}

/** Says where names and passwords are kept, depending on how the app was opened. */
function accountNote() {
  return accountMode === 'device'
    ? '🔒 Names and passwords are saved only on this device, in this browser. Passwords are stored in a protected (hashed) form that cannot be read. Clearing the browser\'s data removes the accounts.'
    : '🔒 Names and passwords are saved only on this computer, in the file data\\users.json. Passwords are stored in a protected (hashed) form that cannot be read.';
}

async function loadUserNames() {
  const r = await api('/api/users');
  auth.users = r.ok ? r.users : [];
  if (screen === 'login' && !$('#authForm input:focus')) render();
}

function startSession(user, how) {
  claimOldData(user.id);
  GLOBAL.set('session', { id: user.id, name: user.name });
  GLOBAL.set('justLoggedIn', how);
  location.hash = 'home';
  location.reload();
}

function logout() {
  Voice.stop();
  GLOBAL.del('session');
  location.hash = 'login';
  location.reload();
}

async function submitAuth(form) {
  const reg = auth.tab === 'register';
  const name = form.elements.name.value.replace(/\s+/g, ' ').trim();
  const pw = form.elements.password.value;
  const fail = key => {
    const msg = AUTH_ERRORS[key] || AUTH_ERRORS.server;
    const p = $('#authErr');
    p.textContent = '⚠️ ' + msg;
    p.hidden = false;
    Voice.say(msg);
  };
  if (name.length < 2) return fail('name');
  if (pw.length < 4) return fail('password');
  if (reg && pw !== form.elements.password2.value) return fail('match');
  const btn = form.querySelector('[type=submit]');
  btn.disabled = true;
  const r = await api(reg ? '/api/register' : '/api/login', { name, password: pw });
  btn.disabled = false;
  if (r.ok) startSession(r.user, reg ? 'register' : 'login');
  else { fail(r.error); if (r.error === 'wrong') { form.elements.password.value = ''; form.elements.password.focus(); } }
}

function changePasswordForm() {
  const form = openDialog('🔑 Change password', `
      <label class="f">Current password<input type="password" name="old" autocomplete="current-password" maxlength="100"></label>
      <label class="f">New password<input type="password" name="new1" autocomplete="new-password" maxlength="100"></label>
      <label class="f">New password again<input type="password" name="new2" autocomplete="new-password" maxlength="100"></label>`,
    fd => {
      const old = String(fd.get('old')), n1 = String(fd.get('new1')), n2 = String(fd.get('new2'));
      if (n1.length < 4) return AUTH_ERRORS.password;
      if (n1 !== n2) return AUTH_ERRORS.match;
      api('/api/change-password', { name: SESSION.name, oldPassword: old, newPassword: n1 }).then(r => {
        if (r.ok) { $('#dlg').close(); toast('✅ Password changed.'); Voice.say('Your password is changed.'); }
        else { const p = $('#dlgErr'); p.textContent = '⚠️ ' + (r.error === 'wrong' ? 'The current password is not right.' : AUTH_ERRORS[r.error] || AUTH_ERRORS.server); p.hidden = false; }
      });
      return '⏳ Checking…';
    }, 'Change');
  form.elements.old.focus();
}

/* ---------- install (PWA) ---------- */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; if (screen === 'home' || screen === 'settings') render(); });

/* ---------- navigation ---------- */
let screen = 'home';
const ui = { showPast: false, query: '' };

/** Nobody can see a screen before logging in; a logged-in user never sees the login screen. */
function allowedScreen(name) {
  if (!SESSION) return 'login';
  return SCREENS[name] && name !== 'login' ? name : 'home';
}

function go(name, announce = false) {
  name = allowedScreen(name);
  if (location.hash !== '#' + name) location.hash = name;
  else { screen = name; render(); }
  if (announce && name !== 'home') Voice.say(SCREENS[name].title);
}
window.addEventListener('hashchange', () => {
  screen = allowedScreen(location.hash.slice(1));
  closeSheet();
  render();
  window.scrollTo(0, 0);
});

/* ---------- rendering ---------- */
function render() {
  const vIcon = S.settings.voice ? '🔊' : '🔇';
  $('#top').innerHTML = screen === 'home' || screen === 'login' ? '' : `
    <div class="bar">
      <button data-act="back" aria-label="Back">◀</button>
      <h1>${SCREENS[screen].title}</h1>
      <button class="icon" data-act="lang-open" aria-label="Change language">🌐</button>
      <button class="icon" data-act="help" aria-label="Read help aloud">❓</button>
      <button class="icon" data-act="voice-toggle" aria-label="Voice on or off">${vIcon}</button>
      <button class="icon" data-act="mic" aria-label="Speak a command">🎤</button>
    </div>`;
  document.body.dataset.screen = screen;
  $('#app').innerHTML = VIEWS[screen]();
  const title = screen === 'home' ? 'Care Companion' : SCREENS[screen].title;
  document.title = title;
  if (currentLang() !== 'en') translateText(title).then(t => { document.title = t; });
}

/** Quick buttons. On phones they sit under SOS; on wide screens they get a full-width row on top. */
function quickRow(where) {
  return `
    <div class="quick-row ${where} pop">
      <a class="qchip q-red" href="tel:${esc(cleanPhone(S.settings.ambulance))}">🚑 Ambulance</a>
      <a class="qchip q-yellow notranslate" href="https://blinkit.com" target="_blank" rel="noopener">🛵 Blinkit</a>
      <a class="qchip q-teal notranslate" href="https://www.1mg.com" target="_blank" rel="noopener">💊 1mg</a>
      <a class="qchip q-indigo" href="${mapUrl('hospital near me')}" target="_blank" rel="noopener">🏨 Hospital</a>
      <button class="qchip q-purple" data-act="quick">⚡ More</button>
    </div>`;
}

function progressRing(done, total) {
  const r = 34, c = 2 * Math.PI * r;
  const frac = total ? done / total : 0;
  return `
    <svg class="ring" viewBox="0 0 84 84" aria-hidden="true">
      <circle cx="42" cy="42" r="${r}" class="ring-bg"/>
      <circle cx="42" cy="42" r="${r}" class="ring-fg" style="stroke-dasharray:${c};stroke-dashoffset:${c * (1 - frac)}"/>
      <text x="42" y="48" text-anchor="middle" class="ring-text">${total ? Math.round(frac * 100) + '%' : '—'}</text>
    </svg>`;
}

const VIEWS = {
  login() {
    const reg = auth.tab === 'register';
    const names = auth.users || [];
    const eye = '<button type="button" class="btn ghost small eye" data-pw-toggle aria-label="Show or hide the password">👁</button>';
    return `
      <div class="login-wrap">
        <div class="login-card pop">
        <div class="login-side">
          <div class="login-top">
            <button class="chip-btn dark notranslate" data-act="lang-open" aria-label="Change language">🌐 ${esc(langName(currentLang()))} ▾</button>
            <button class="chip-btn dark" data-act="help">❓ Help</button>
          </div>
          <img class="login-logo" src="icon.svg" alt="">
          <h2 class="title center">Care Companion</h2>
          <p class="hint center">${reg ? 'Create your account — you only need your name and a password.' : 'Welcome! Please log in.'}</p>
          <p class="hint center small-print wide-only">${esc(accountNote())}</p>
        </div>
        <div class="login-main">
          <div class="tabs" role="tablist">
            <button class="tab ${reg ? '' : 'on'}" role="tab" aria-selected="${!reg}" data-act="auth-tab" data-tab="login">🔓 Log in</button>
            <button class="tab ${reg ? 'on' : ''}" role="tab" aria-selected="${reg}" data-act="auth-tab" data-tab="register">✨ Create account</button>
          </div>
          ${!reg && names.length ? `
            <p class="bold">👤 Who are you? Tap your name:</p>
            <div class="chips">${names.map(n => `<button type="button" class="chip ${auth.picked === n ? 'on' : ''}" data-act="auth-pick" data-name="${esc(n)}">${nt(n)}</button>`).join('')}</div>` : ''}
          <form id="authForm" class="login-form" novalidate>
            <label class="f">Your name
              <input type="text" name="name" value="${esc(reg ? '' : auth.picked)}" autocomplete="username" maxlength="40" class="notranslate">
            </label>
            <label class="f">Password
              <span class="pw-row"><input type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" maxlength="100">${eye}</span>
            </label>
            ${reg ? `
              <label class="f">Type the password again
                <span class="pw-row"><input type="password" name="password2" autocomplete="new-password" maxlength="100">${eye}</span>
              </label>
              <p class="hint">Use at least 4 letters or numbers. Write it down and keep it somewhere safe.</p>` : ''}
            <p class="auth-err" id="authErr" role="alert" hidden></p>
            <button type="submit" class="btn xl ${reg ? 'grad-pink' : 'grad-teal'}">${reg ? '✨ Create my account' : '🔓 Log in'}</button>
          </form>
          <button class="btn ghost switch-auth" data-act="auth-tab" data-tab="${reg ? 'login' : 'register'}">${reg ? 'I already have an account — 🔓 Log in' : 'New here? ✨ Create an account'}</button>
          <p class="hint center small-print narrow-only">${esc(accountNote())}</p>
        </div>
        </div>
      </div>`;
  },

  home() {
    const h = new Date().getHours();
    const [greet, sky] = h < 12 ? ['Good morning', '🌅'] : h < 17 ? ['Good afternoon', '☀️'] : ['Good evening', '🌙'];
    const doses = todayDoses();
    const done = doses.filter(d => d.taken).length;
    const now = minutesOf(nowHHMM());
    const next = doses.find(d => !d.taken && minutesOf(d.time) >= now - 30) || doses.find(d => !d.taken);
    const appt = upcomingAppts()[0];
    const st = streak();
    const cheer = CHEERS[new Date().getDate() % CHEERS.length];
    const notifCard = 'Notification' in window && Notification.permission === 'default' && (S.medicines.length || S.appointments.length) ? `
      <div class="card warn pop">
        <h3>🔔 Turn on reminders</h3>
        <p>Allow notifications so the app can remind you about medicines and appointments.</p>
        <button class="btn orange" data-act="notif">Turn on reminders</button>
      </div>` : '';
    return `
      ${quickRow('wide-only')}
      <div class="home-cols"><div class="col">
      <section class="hero pop">
        <div class="hero-top">
          <button class="chip-btn notranslate" data-act="lang-open" aria-label="Change language">🌐 ${esc(langName(currentLang()))} ▾</button>
          <button class="chip-btn" data-act="voice-toggle" aria-label="Voice on or off">${S.settings.voice ? '🔊 Voice on' : '🔇 Voice off'}</button>
          <button class="chip-btn" data-act="go" data-to="settings" aria-label="Your account">👤 ${nt(SESSION.name)}</button>
        </div>
        <div class="hero-sky">${sky}</div>
        <h2 class="title">${greet}${S.settings.name ? ', ' + nt(S.settings.name) : ''}!</h2>
        <p class="hero-date">${fmtDate(new Date())}</p>
      </section>

      <button class="btn sos-home pop" data-act="go" data-to="sos"><span class="big notranslate">🚨 SOS</span><span class="sub">Emergency help</span></button>

      ${quickRow('narrow-only')}

      ${notifCard}
      ${emptyMeds().length ? `
        <div class="card empty pop">
          <h3>⚠️ Medicine finished: ${emptyMeds().map(m => nt(m.name)).join(', ')}</h3>
          <button class="btn yellow" data-act="order-open" data-id="${esc(emptyMeds()[0].id)}">🛵 Order on Blinkit</button>
        </div>` : ''}

      <div class="card progress pop" data-act="go" data-to="medicine" role="button" tabindex="0">
        <div class="line">
          ${progressRing(done, doses.length)}
          <div class="grow">
            <h3>💊 Today's medicines</h3>
            <p class="big-text">${!doses.length ? 'No medicines added yet' : !next ? 'All done today! 🎉' : `Next: ${nt(next.med.name)} at ${fmtTime(next.time)}`}</p>
            ${doses.length ? `<p class="muted">${done} of ${doses.length} taken</p>` : ''}
          </div>
        </div>
        ${st > 0 ? `<p class="streak">🔥 ${st}-day streak — keep going!</p>` : ''}
        ${appt ? `<p class="appt-line">🩺 Next appointment: ${nt(appt.doctor)} — ${fmtDateTime(appt.at)}</p>` : ''}
      </div>

      <div class="cheer pop"><span class="float">🌟</span> ${cheer}</div>
      </div><div class="col">

      <div class="grid tiles">
        <button class="tile t-teal pop" style="--i:1" data-act="go" data-to="medicine"><span class="e">💊</span>Medicines</button>
        <button class="tile t-blue pop" style="--i:2" data-act="go" data-to="doctor"><span class="e">🩺</span>Doctor</button>
        <button class="tile t-orange pop" style="--i:3" data-act="go" data-to="delivery"><span class="e">🛒</span>Order Medicines</button>
        <button class="tile t-pink pop" style="--i:4" data-act="go" data-to="family"><span class="e">👨‍👩‍👧</span>Family</button>
        <button class="tile t-green pop" style="--i:5" data-act="read-all"><span class="e">🔊</span>Read Reminders</button>
        <button class="tile t-violet pop" style="--i:6" data-act="go" data-to="settings"><span class="e">⚙️</span>Settings</button>
      </div>
      <button class="btn indigo mic-btn" data-act="mic">🎤&nbsp; Tap and speak</button>
      <p class="hint center">Say "medicine", "call my daughter", "read reminders" or "emergency" — in your language.</p>
      <button class="btn teal-soft" data-act="how">❓ How to use this app</button>
      ${installPrompt ? '<button class="btn ghost" data-act="install">📲 Install this app on your phone</button>' : ''}
      </div></div>`;
  },

  sos() {
    const people = sosRecipients();
    const top = sos.count === null ? `
        <div class="sos-wrap"><button class="sos-big" data-act="sos-start" ${sos.busy ? 'disabled' : ''}><span class="big notranslate">SOS</span><span class="sub">Press for help</span></button></div>` : `
        <p class="center big-text">Sending alert in</p>
        <div class="count" aria-live="assertive">${sos.count}</div>
        <button class="btn gray xl" data-act="sos-cancel">✋&nbsp; CANCEL</button>`;
    return `
      ${!S.contacts.length ? `
        <div class="card warn">
          <h3>⚠️ No emergency contacts yet</h3>
          <p>Add up to 6 family members who should get your SOS alert on WhatsApp.</p>
          <button class="btn orange" data-act="go" data-to="family">➕ Add contacts</button>
        </div>` : ''}
      ${top}
      ${sos.busy ? '<div class="scan-progress"><div class="spinner"></div><p>Getting your location…</p></div>' : ''}
      ${sos.status ? `<div class="card alert pop"><p class="big-text bold">${esc(sos.status)}</p></div>` : ''}
      ${sos.ready ? `
        <h2 class="section">Send on WhatsApp:</h2>
        ${people.map((p, i) => `
          <a class="btn wa ${!sos.sent[p.id] && people.findIndex(x => !sos.sent[x.id]) === i ? 'pulse' : ''}" href="${esc(waLink(p.phone, sos.message))}" target="_blank" rel="noopener" data-wa-id="${esc(p.id)}">
            ${sos.sent[p.id] ? '✓ Opened for' : '🟢 Send to'} ${nt(p.name)}
          </a>`).join('')}
        <button class="btn wa-outline" data-act="share-text" data-text="${esc(sos.message)}">📤 Send to many WhatsApp chats at once</button>
        <a class="btn red" href="${esc(smsLink(people.map(c => c.phone), sos.message))}">💬 Also send as SMS to all</a>` : ''}
      <p class="hint">Your location is shared only when you press SOS. WhatsApp opens with the message ready — just press Send.</p>
      <div class="row">
        <a class="btn red" href="tel:${esc(cleanPhone(S.settings.emergency))}">🆘 Call ${nt(S.settings.emergency)}</a>
        <a class="btn orange" href="tel:${esc(cleanPhone(S.settings.ambulance))}">🚑 Ambulance ${nt(S.settings.ambulance)}</a>
      </div>
      ${people.length ? '<h2 class="section">Your emergency contacts:</h2>' : ''}
      ${people.map(p => `
        <div class="card">
          <div class="line">
            <div class="grow">
              <h3>${nt(p.name)}</h3>
              <p class="muted">${p.relation ? esc(p.relation) + ' • ' : ''}${nt(p.phone)}</p>
            </div>
            <a class="btn green small" href="tel:${esc(cleanPhone(p.phone))}">📞 Call</a>
          </div>
        </div>`).join('')}`;
  },

  medicine() {
    const doses = todayDoses();
    const done = doses.filter(d => d.taken).length;
    const now = minutesOf(nowHHMM());
    return `
      ${doses.length ? `
        <div class="card progress pop">
          <div class="line">
            ${progressRing(done, doses.length)}
            <div class="grow">
              <h3>${done === doses.length ? 'All done today! 🎉' : `${done} of ${doses.length} taken`}</h3>
              <p class="muted">${done === doses.length ? 'Wonderful — see you tomorrow!' : pick(CHEERS)}</p>
            </div>
          </div>
        </div>` : ''}
      ${emptyMeds().length ? `
        <div class="card empty wide pop">
          <h3>⚠️ ${emptyMeds().length === 1 ? 'A medicine has run out' : `${emptyMeds().length} medicines have run out`}</h3>
          ${emptyMeds().map(m => `
            <div class="row">
              <a class="btn yellow" href="${esc(blinkitUrl(m.name))}" target="_blank" rel="noopener" data-ordered="${esc(m.id)}">🛵 ${nt(m.name)} — <span>Order on Blinkit</span></a>
            </div>`).join('')}
        </div>` : ''}
      <button class="btn grad-purple scan-big" data-act="med-scan">📷 Add medicine with camera<small>Opens <span class="notranslate">Google Lens</span> to read the name</small></button>
      <button class="btn grad-teal" data-act="med-add">⌨️ Add medicine by typing</button>
      <input type="file" accept="image/*" capture="environment" id="medScanInput" hidden>
      <h2 class="section">Today's medicines</h2>
      ${!doses.length ? '<p class="hint">No medicines yet. Tap "Add medicine with camera" and take a photo of the strip or box.</p>' : ''}
      ${doses.map((d, i) => `
        <div class="card dose ${d.taken ? 'green' : ''} pop" style="--i:${i}">
          <div class="line">
            <div class="thumb">${d.med.photo ? `<img src="${d.med.photo}" alt="">` : '💊'}</div>
            <div class="grow">
              <h3>${nt(d.med.name)}</h3>
              <p>⏰ ${fmtTime(d.time)} ${!d.taken && minutesOf(d.time) < now ? '<span class="overdue">· due</span>' : ''}</p>
              ${d.med.dose ? `<p class="muted">${nt(d.med.dose)}</p>` : ''}
              ${d.med.empty ? '<span class="empty-badge">⚠️ Finished</span>' : ''}
            </div>
          </div>
          <button class="btn ${d.taken ? 'green' : 'orange'}" data-act="dose" data-id="${esc(d.med.id)}" data-time="${esc(d.time)}">${d.taken ? '✓ Taken — tap to undo' : '✅ I took it'}</button>
        </div>`).join('')}
      ${doses.length ? '<button class="btn indigo" data-act="read-meds">🔊 Read today\'s medicines</button>' : ''}
      ${S.medicines.length ? '<h2 class="section">My medicine list</h2>' : ''}
      ${S.medicines.map(m => `
        <div class="card ${m.empty ? 'empty' : ''}">
          <div class="line">
            <div class="thumb">${m.photo ? `<img src="${m.photo}" alt="">` : '💊'}</div>
            <div class="grow">
              <h3>${nt(m.name)}</h3>
              ${m.dose ? `<p>${nt(m.dose)}</p>` : ''}
              <p class="muted">Every day at: ${m.times.map(fmtTime).join(', ')}</p>
            </div>
          </div>
          ${m.empty ? `
            <div class="empty-strip">
              <p>⚠️ This medicine is finished</p>
              <a class="btn yellow" href="${esc(blinkitUrl(m.name))}" target="_blank" rel="noopener" data-ordered="${esc(m.id)}">🛵 Order on Blinkit</a>
              <button class="btn ghost" data-act="med-restock" data-id="${esc(m.id)}">✅ I have it again</button>
            </div>` : `
            <button class="btn orange" data-act="med-empty" data-id="${esc(m.id)}">🚫 Medicine finished? Order more</button>`}
          <div class="row">
            <button class="btn ghost" data-act="med-edit" data-id="${esc(m.id)}">✏️ Edit</button>
            <button class="btn ghost" data-act="med-del" data-id="${esc(m.id)}">🗑 Delete</button>
          </div>
        </div>`).join('')}
      <p class="hint">⏰ The alarm rings with the medicine name and dose while this app is open (it can stay open in the background).</p>`;
  },

  doctor() {
    const apptCard = (a, faded) => {
      const doc = findDoctor(a.doctor);
      return `
        <div class="card ${faded ? 'faded' : 'blue'} pop">
          <h3>🩺 ${nt(a.doctor)}</h3>
          <p>📅 ${fmtDateTime(a.at)}</p>
          ${a.notes ? `<p class="muted">📝 ${nt(a.notes)}</p>` : ''}
          <div class="row">
            ${doc && doc.phone ? `<a class="btn ghost" href="tel:${esc(cleanPhone(doc.phone))}">📞 Call doctor</a>` : ''}
            <button class="btn ghost" data-act="appt-del" data-id="${esc(a.id)}">🗑 Delete</button>
          </div>
        </div>`;
    };
    const up = upcomingAppts(), past = pastAppts();
    return `
      <button class="btn grad-blue" data-act="appt-add">📅 Book / record appointment</button>
      <p class="hint">To book, call your doctor below, then record the date and time here. You will be reminded 1 day and 1 hour before.</p>
      <h2 class="section">Upcoming appointments</h2>
      ${!up.length ? '<p class="hint">No upcoming appointments.</p>' : ''}
      ${up.map(a => apptCard(a, false)).join('')}
      ${past.length ? `<button class="btn ghost" data-act="past">${ui.showPast ? 'Hide past appointments' : `Show past appointments (${past.length})`}</button>` : ''}
      ${ui.showPast ? past.map(a => apptCard(a, true)).join('') : ''}
      <h2 class="section">My doctors</h2>
      ${!S.doctors.length ? '<p class="hint">Save your doctors\' details so you can call them quickly.</p>' : ''}
      ${S.doctors.map(d => `
        <div class="card pop">
          <h3>🩺 ${nt(d.name)}</h3>
          ${d.specialty ? `<p>${esc(d.specialty)}</p>` : ''}
          ${d.phone ? `<p>📞 ${nt(d.phone)}</p>` : ''}
          ${d.address ? `<p class="muted">📍 ${nt(d.address)}</p>` : ''}
          <div class="row">
            ${d.phone ? `<a class="btn green" href="tel:${esc(cleanPhone(d.phone))}">📞 Call</a>` : ''}
            ${d.address ? `<a class="btn indigo" href="${esc(mapUrl(d.address))}" target="_blank" rel="noopener">🗺 Map</a>` : ''}
          </div>
          <div class="row">
            <button class="btn ghost" data-act="doc-edit" data-id="${esc(d.id)}">✏️ Edit</button>
            <button class="btn ghost" data-act="doc-del" data-id="${esc(d.id)}">🗑 Delete</button>
          </div>
        </div>`).join('')}
      <button class="btn indigo" data-act="doc-add">➕ Add doctor</button>
      <a class="btn ghost" href="${mapUrl('doctors near me')}" target="_blank" rel="noopener">🔍 Find doctors / hospitals nearby</a>`;
  },

  delivery() {
    return `
      <div class="card warn">
        <h3>⚡ Fast help</h3>
        <div class="row">
          <a class="btn red" href="tel:${esc(cleanPhone(S.settings.ambulance))}">🚑 Ambulance</a>
          <a class="btn yellow notranslate" href="https://blinkit.com" target="_blank" rel="noopener">🛵 Blinkit</a>
        </div>
      </div>
      <h2 class="section">Find a medicine</h2>
      <label class="f">Medicine name
        <input type="search" id="medQuery" value="${esc(ui.query)}" placeholder="e.g. Paracetamol" autocomplete="off" class="notranslate">
      </label>
      <div class="row">
        <button class="btn ghost" data-act="query-mic">🎤 Say it</button>
        <button class="btn lens" data-act="lens-main">📷 Photo · <span class="notranslate">Google Lens</span></button>
      </div>
      <button class="btn ghost" data-act="paste-main">📋 Paste name (if it didn't fill in)</button>
      <button class="link-btn" data-act="scan-main">🔤 Or read the name here instead (works without internet)</button>
      <input type="file" accept="image/*" capture="environment" id="scanInputMain" hidden>
      <div id="scanAreaMain"></div>
      ${S.medicines.length ? `<p class="hint">Or choose one of your medicines:</p>
        <div class="chips">${S.medicines.map(m => `<button class="chip" data-act="pick-med" data-name="${esc(m.name)}">${nt(m.name)}</button>`).join('')}</div>` : ''}
      <h2 class="section">Medicine shops</h2>
      ${SERVICES.map((s, i) => `
        <div class="card svc pop" style="--i:${i}">
          <h3>${s.emoji} ${nt(s.name)}</h3>
          ${s.note ? `<p class="muted">${s.note}</p>` : ''}
          <div class="row">
            <a class="btn ${i === 0 ? 'yellow' : ''}" href="${esc(s.site)}" target="_blank" rel="noopener">Open</a>
            <button class="btn indigo" data-act="svc-search" data-i="${i}">🔍 Search</button>
          </div>
        </div>`).join('')}
      <h2 class="section">More help</h2>
      <a class="btn green" href="${mapUrl('pharmacy near me')}" target="_blank" rel="noopener">📍 Find a pharmacy near me</a>
      <button class="btn ghost" data-act="web-search">🌐 Search the web for this medicine</button>
      ${S.medicines.length ? '<button class="btn ghost" data-act="share-meds">📤 Share my medicine list (to family or pharmacy)</button>' : ''}`;
  },

  family() {
    const full = S.contacts.length >= MAX_CONTACTS;
    const canPick = 'contacts' in navigator && 'ContactsManager' in window;
    const colors = ['t-pink', 't-blue', 't-orange', 't-green', 't-violet', 't-teal'];
    return `
      <p class="muted">${S.contacts.length} of ${MAX_CONTACTS} contacts saved</p>
      ${!S.contacts.length ? '<p class="hint">Add family members and emergency contacts. People marked for SOS get your alert and location on WhatsApp.</p>' : ''}
      ${S.contacts.map((c, i) => `
        <div class="card contact pop" style="--i:${i}">
          <div class="line">
            <div class="avatar ${colors[i % colors.length]}">${esc((c.name.trim()[0] || '?').toUpperCase())}</div>
            <div class="grow">
              <h3 style="font-size:24px">${nt(c.name)}</h3>
              ${c.relation ? `<p>${esc(c.relation)}</p>` : ''}
              <p>📞 ${nt(c.phone)}</p>
            </div>
          </div>
          <p class="tags">${c.sos ? '<span class="tag red">🚨 SOS alerts</span>' : ''}${c.medAlerts !== false ? '<span class="tag green">💊 Medicine updates</span>' : ''}</p>
          <div class="row">
            <a class="btn green" href="tel:${esc(cleanPhone(c.phone))}" data-say="Calling ${esc(c.name)}">📞 Call</a>
            <a class="btn wa" href="${esc(waLink(c.phone, ''))}" target="_blank" rel="noopener">🟢 WhatsApp</a>
          </div>
          <div class="row">
            <button class="btn ghost" data-act="contact-edit" data-id="${esc(c.id)}">✏️ Edit</button>
            <button class="btn ghost" data-act="contact-del" data-id="${esc(c.id)}">🗑 Delete</button>
          </div>
        </div>`).join('')}
      ${full ? `<p class="hint">You have saved the maximum of ${MAX_CONTACTS} contacts. Delete one to add another.</p>` : `
        ${canPick ? '<button class="btn grad-pink" data-act="contact-pick">📇 Choose from phone contacts</button>' : ''}
        <button class="btn indigo" data-act="contact-add">➕ Add a contact</button>`}`;
  },

  settings() {
    const notif = !('Notification' in window) ? 'Not supported in this browser'
      : Notification.permission === 'granted' ? 'On ✓' : Notification.permission === 'denied' ? 'Blocked (allow in browser settings)' : 'Off';
    const cur = currentLang();
    return `
      <h2 class="section">👤 Your account</h2>
      <div class="card wide account">
        <p class="big-text">Logged in as <b>${nt(SESSION.name)}</b></p>
        <div class="row">
          <button class="btn ghost" data-act="change-pw">🔑 Change password</button>
          <button class="btn red" data-act="logout">🚪 Log out</button>
        </div>
      </div>

      <h2 class="section">🌐 Language</h2>
      <p class="hint">The app and the voice use this language. English is the default.</p>
      <button class="btn grad-teal notranslate" data-act="lang-open">🌐 ${esc(langName(cur))}${cur !== 'en' ? ' · ' + esc(langInfo(cur)?.[2] || '') : ''} — Change</button>
      ${cur !== 'en' ? '<button class="btn ghost notranslate" data-act="lang" data-code="en">↩ Back to English</button>' : ''}

      <h2 class="section">🔊 Voice & alarm</h2>
      <label class="switch">Voice (speaker) <input type="checkbox" data-setting="voice" ${S.settings.voice ? 'checked' : ''}></label>
      <label class="switch">Speak slowly <input type="checkbox" data-setting="slow" ${S.settings.slow ? 'checked' : ''}></label>
      <label class="switch">Medicine alarm sound <input type="checkbox" data-setting="alarm" ${S.settings.alarm ? 'checked' : ''}></label>
      <div class="row">
        <button class="btn ghost" data-act="test-voice">🔊 Test voice</button>
        <button class="btn ghost" data-act="test-alarm">⏰ Test alarm</button>
      </div>

      <h2 class="section">👤 About you</h2>
      <label class="f">Your name (used in SOS and family messages)
        <input type="text" data-setting="name" value="${esc(S.settings.name)}" autocomplete="name" class="notranslate">
      </label>
      <div class="row">
        <label class="f">Emergency number<input type="tel" data-setting="emergency" value="${esc(S.settings.emergency)}" class="notranslate"></label>
        <label class="f">Ambulance number<input type="tel" data-setting="ambulance" value="${esc(S.settings.ambulance)}" class="notranslate"></label>
      </div>
      <label class="f">Country code for WhatsApp (91 = India)
        <input type="tel" data-setting="countryCode" value="${esc(S.settings.countryCode)}" class="notranslate">
      </label>

      <h2 class="section">👨‍👩‍👧 Family updates</h2>
      <label class="switch">Offer to tell family on WhatsApp when I take a medicine <input type="checkbox" data-setting="tellFamily" ${S.settings.tellFamily ? 'checked' : ''}></label>

      <h2 class="section">🔔 Reminders</h2>
      <p>Notifications: <b>${notif}</b></p>
      ${'Notification' in window && Notification.permission === 'default' ? '<button class="btn orange" data-act="notif">🔔 Turn on reminders</button>' : ''}
      <p class="hint">Alarms ring while the app is open or running in the background. Install it on your home screen and don't close it.</p>
      ${installPrompt ? '<button class="btn ghost" data-act="install">📲 Install this app on your phone</button>' : ''}

      <h2 class="section">💾 Your data</h2>
      <p class="hint">Everything is saved only in this browser on this device. Clearing browser data will erase it.</p>
      <div class="row">
        <button class="btn ghost" data-act="export">⬇️ Back up</button>
        <button class="btn ghost" data-act="import">⬆️ Restore</button>
      </div>`;
  },
};

/* ---------- dialogs ---------- */
function openDialog(title, bodyHtml, onSave, saveLabel = 'Save', cancelLabel = 'Cancel') {
  const dlg = $('#dlg');
  dlg.innerHTML = `
    <form id="dlgForm" novalidate>
      <h2>${title}</h2>
      ${bodyHtml}
      <p class="hint" id="dlgErr" hidden></p>
      <div class="row sticky-actions">
        <button type="button" class="btn ghost" data-close>${cancelLabel}</button>
        <button type="submit" class="btn">${saveLabel}</button>
      </div>
    </form>`;
  const form = $('#dlgForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = onSave(new FormData(form), form);
    if (typeof err === 'string') { const p = $('#dlgErr'); p.textContent = '⚠️ ' + err; p.hidden = false; return; }
    dlg.close();
  });
  $('[data-close]', dlg).addEventListener('click', () => dlg.close());
  dlg.showModal();
  return form;
}

function confirmBox(message, onYes) {
  const form = openDialog('Are you sure?', `<p class="big-text">${message}</p>`, () => { onYes(); }, 'Delete');
  $('button[type=submit]', form).classList.add('red');
}

const field = (name, label, value = '', type = 'text', extra = '') =>
  `<label class="f">${label}<input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;

const DOSE_AMOUNTS = ['½ tablet', '1 tablet', '2 tablets', '1 capsule', '5 ml', '10 ml', '1 spoon', '2 drops'];
const DOSE_WHEN = ['after food', 'before food', 'with water', 'at bedtime'];

function medicineForm(m, { scanFile = null, lens = false } = {}) {
  let photo = m?.photo || '';
  const timeRow = t => `<div class="time-row"><input type="time" name="time" value="${esc(t)}" required><button type="button" class="btn ghost small" data-rm>Remove</button></div>`;
  const chip = (v, cls = '') => `<button type="button" class="chip ${cls}" data-dose-chip="${esc(v)}">${esc(v)}</button>`;
  const form = openDialog(m ? 'Edit medicine' : 'Add medicine', `
      <div class="photo-row">
        <div class="thumb big" id="photoBox">${photo ? `<img src="${photo}" alt="">` : '💊'}</div>
        <button type="button" class="btn lens" data-lens>📷 ${photo ? 'New photo' : 'Take a photo'} · <span class="notranslate">Google Lens</span></button>
      </div>
      <div class="lens-box">
        <p class="lens-q">✨ The name is filled in here on its own. For <span class="notranslate">Google</span>'s reading, copy the name in <span class="notranslate">Google Lens</span> and come back.</p>
        <button type="button" class="btn ghost" data-paste-name>📋 Paste name (if it didn't fill in)</button>
        <button type="button" class="link-btn" data-scan>🔤 Or read the name here instead (works without internet)</button>
      </div>
      <input type="file" accept="image/*" capture="environment" id="scanInput" hidden>
      <div id="scanArea"></div>
      <div class="name-row">
        ${field('name', 'Medicine name', m?.name, 'text', 'required')}
        <button type="button" class="btn indigo" data-say-into="name" aria-label="Say the medicine name">🎤</button>
      </div>
      <div class="dose-ask" id="doseAsk">
        <p class="q">💊 How much do you take each time? (dosage)</p>
        <div class="name-row">
          ${field('dose', 'Dosage', m?.dose, 'text', 'placeholder="e.g. 1 tablet after food"')}
          <button type="button" class="btn indigo" data-say-into="dose" aria-label="Say the dosage">🎤</button>
        </div>
        <div class="chips" id="strengthChips"></div>
        <div class="chips">${DOSE_AMOUNTS.map(v => chip(v)).join('')}</div>
        <div class="chips">${DOSE_WHEN.map(v => chip(v, 'alt')).join('')}</div>
        <button type="button" class="btn ghost small" data-dose-clear>✖ Clear dosage</button>
      </div>
      <p class="bold" style="margin:0">⏰ Alarm times</p>
      <div id="times">${(m?.times || []).map(timeRow).join('')}</div>
      <div class="row">
        <button type="button" class="btn ghost" data-quick="08:00">🌅 8 AM</button>
        <button type="button" class="btn ghost" data-quick="13:00">☀️ 1 PM</button>
        <button type="button" class="btn ghost" data-quick="21:00">🌙 9 PM</button>
      </div>
      <button type="button" class="btn ghost" data-quick="">⏰ Add another time</button>`,
    fd => {
      const name = String(fd.get('name') || '').trim();
      const times = [...new Set(fd.getAll('time').map(String).filter(Boolean))].sort();
      if (!name) return 'Please enter the medicine name, or take a photo.';
      if (!times.length) { Voice.say('Please choose when to take it. Tap 8 AM, 1 PM or 9 PM.'); return 'Please add at least one alarm time.'; }
      const med = { id: m?.id || uid(), name, dose: String(fd.get('dose') || '').trim(), times, photo, empty: m?.empty || false };
      const i = S.medicines.findIndex(x => x.id === med.id);
      if (i >= 0) S.medicines[i] = med; else S.medicines.push(med);
      if (!save('medicines') && photo) { med.photo = ''; save('medicines'); }
      Voice.say(`Saved ${name}. The alarm will ring every day.`);
      render();
      if ('Notification' in window && Notification.permission === 'default') askNotifications();
    });
  const box = $('#times', form);
  form.addEventListener('click', e => {
    const q = e.target.closest('[data-quick]');
    if (q) {
      const v = q.dataset.quick;
      if (v && [...box.querySelectorAll('input')].some(i => i.value === v)) return;
      box.insertAdjacentHTML('beforeend', timeRow(v));
      if (!v) box.lastElementChild.querySelector('input').focus();
    }
    const rm = e.target.closest('[data-rm]');
    if (rm) rm.parentElement.remove();
    if (e.target.closest('[data-scan]')) pickPhoto($('#scanInput', form), runScan);
    const dc = e.target.closest('[data-dose-chip]');
    if (dc) {
      const el = form.elements.dose, v = dc.textContent.trim(); // the words shown, in the chosen language
      if (!el.value.toLowerCase().includes(v.toLowerCase())) el.value = el.value ? `${el.value}, ${v}` : v;
      dc.classList.add('on');
    }
    if (e.target.closest('[data-dose-clear]')) {
      form.elements.dose.value = '';
      form.querySelectorAll('[data-dose-chip]').forEach(b => b.classList.remove('on'));
    }
    const sayInto = e.target.closest('[data-say-into]');
    if (sayInto) {
      const name = sayInto.dataset.sayInto;
      listen(name === 'dose' ? 'Say the dosage, like "one tablet after food".' : 'Say the medicine name.', t => { form.elements[name].value = t; });
    }
    if (e.target.closest('[data-lens]')) useGoogleLens();
    if (e.target.closest('[data-paste-name]')) pasteLensName();
  });

  let fullPhoto = scanFile;    // the full-size photo (the saved one is only a small preview)
  let lensPending = false;     // true while the user is away in Google Lens

  const setThumb = async file => {
    try { photo = scaledCanvas(await loadImage(file), 240).toDataURL('image/jpeg', 0.7); $('#photoBox', form).innerHTML = `<img src="${photo}" alt="">`; } catch { }
  };

  /** Highlights the dosage question and asks it out loud. */
  function askDose(doses = []) {
    if (doses.length) $('#strengthChips', form).innerHTML = `<span class="bold">Strength on the pack:</span> ${doses.map(d => chip(d, 'notranslate')).join('')}`;
    const ask = $('#doseAsk', form);
    ask.classList.remove('attention'); void ask.offsetWidth; ask.classList.add('attention');
    ask.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (!form.elements.dose.value) form.elements.dose.focus({ preventScroll: true });
    Voice.say(`I found ${form.elements.name.value}. How much do you take each time? For example, one tablet after food. Tap a button or press the microphone.`);
  }

  let builtInDoses = [];       // strengths the built-in reader found on the pack
  let clipBefore = '';         // copied text from before Lens opened (so old text is never used)
  let dosePrompted = false;

  /** After a photo: fill in the name and strength. `quiet` = Google Lens is open, so wait to ask. */
  async function runScan(file, { quiet = false } = {}) {
    fullPhoto = file;
    const found = await scanPhoto(file, $('#scanArea', form), {
      onThumb: t => { photo = t; $('#photoBox', form).innerHTML = `<img src="${t}" alt="">`; },
      onName: n => { if (!lensNameUsed) form.elements.name.value = n; },
      autoPick: true,
      quiet,
    });
    if (!found) return;
    builtInDoses = found.doses;
    if (!quiet) { dosePrompted = true; askDose(found.doses); }
  }
  let lensNameUsed = false;    // once Google's name is filled in, the built-in guess never overwrites it

  /** Opens Google Lens. On a laptop the photo is also read here at the same time, so the
      name is usually filled in on its own before you even come back. */
  async function useGoogleLens() {
    lensPending = true;
    readCopiedName().then(t => { clipBefore = t; }); // don't wait: opening Lens must stay part of the tap
    const isPhone = matchMedia('(pointer: coarse)').matches;
    if (isPhone) { openGoogleLens(null); return; }
    const go = file => { runScan(file, { quiet: true }); openGoogleLens(file); };
    if (fullPhoto) { go(fullPhoto); return; }
    pickPhoto($('#scanInput', form), async file => { fullPhoto = file; await setThumb(file); go(file); });
  }

  function useName(name, fromLens) {
    lensNameUsed = lensNameUsed || fromLens;
    form.elements.name.value = name;
    form.querySelector('.lens-box').classList.remove('waiting');
    if (fromLens) toast(`✅ Name from Google Lens: ${name}`, 4000);
    if (!dosePrompted || fromLens) { dosePrompted = true; askDose(builtInDoses); }
  }

  /** Manual fallback: the "Paste name" button. */
  async function pasteLensName() {
    const name = await readCopiedName();
    if (!name) {
      form.elements.name.focus();
      toast('📋 Nothing copied yet. In Google Lens, press and hold the medicine name and tap Copy. Or click in the name box and press Ctrl + V.', 8000);
      Voice.say('Nothing is copied yet. In Google Lens, press and hold the medicine name and tap copy.');
      return;
    }
    lensPending = false;
    useName(name, true);
  }

  /* Coming back from Google Lens (the app window gets focus again): pick up the copied name
     automatically; if nothing was copied, use the name the app read from the photo itself. */
  let checking = false;
  const onReturn = async () => {
    if (document.hidden || !lensPending || !$('#dlg').open || checking) return;
    checking = true;
    try {
      await sleep(300);
      const copied = await readCopiedName();
      if (copied && copied !== clipBefore && copied !== form.elements.name.value) {
        clipBefore = copied;
        useName(copied, true);
      } else if (form.elements.name.value.trim() && !dosePrompted) {
        useName(form.elements.name.value.trim(), false);
      } else if (!form.elements.name.value.trim()) {
        form.querySelector('.lens-box').classList.add('waiting');
        Voice.say('Welcome back. In Google Lens, copy the medicine name. I will fill it in when you come back.');
      }
    } finally { checking = false; }
  };
  document.addEventListener('visibilitychange', onReturn);
  window.addEventListener('focus', onReturn);
  $('#dlg').addEventListener('close', () => {
    document.removeEventListener('visibilitychange', onReturn);
    window.removeEventListener('focus', onReturn);
  }, { once: true });

  if (scanFile) runScan(scanFile);
  if (lens) useGoogleLens(); // opened from "Add medicine with camera": go straight to Google Lens
}

function doctorForm(d) {
  openDialog(d ? 'Edit doctor' : 'Add doctor', `
      ${field('name', 'Doctor\'s name', d?.name, 'text', 'required class="notranslate"')}
      ${field('specialty', 'Speciality (e.g. Heart, General)', d?.specialty)}
      ${field('phone', 'Phone number', d?.phone, 'tel', 'class="notranslate"')}
      ${field('address', 'Hospital / clinic address', d?.address, 'text', 'class="notranslate"')}`,
    fd => {
      const name = String(fd.get('name') || '').trim();
      if (!name) return 'Please enter the doctor\'s name.';
      const doc = { id: d?.id || uid(), name, specialty: String(fd.get('specialty')).trim(), phone: String(fd.get('phone')).trim(), address: String(fd.get('address')).trim() };
      const i = S.doctors.findIndex(x => x.id === doc.id);
      if (i >= 0) S.doctors[i] = doc; else S.doctors.push(doc);
      save('doctors');
      render();
    });
}

function appointmentForm() {
  const tomorrow = new Date(Date.now() + 86400000);
  const form = openDialog('Appointment', `
      ${S.doctors.length ? `<p style="margin:0">Choose a doctor:</p>
        ${S.doctors.map((d, i) => `<button type="button" class="btn ghost ${i === 0 ? 'chosen' : ''}" data-doc="${esc(d.name)}">${nt(d.name)}</button>`).join('')}` : ''}
      ${field('doctor', 'Doctor\'s name', S.doctors[0]?.name || '', 'text', 'required class="notranslate"')}
      ${field('date', 'Date', dayKey(tomorrow), 'date', 'required')}
      ${field('time', 'Time', '10:00', 'time', 'required')}
      ${field('notes', 'Notes (e.g. bring reports)')}`,
    fd => {
      const doctor = String(fd.get('doctor') || '').trim();
      const date = String(fd.get('date') || ''), time = String(fd.get('time') || '');
      if (!doctor) return 'Please enter the doctor\'s name.';
      if (!date || !time) return 'Please choose the date and time.';
      const at = new Date(`${date}T${time}`).getTime();
      if (isNaN(at)) return 'Please choose a valid date and time.';
      S.appointments.push({ id: uid(), doctor, at, notes: String(fd.get('notes') || '').trim() });
      save('appointments');
      Voice.say(`Appointment saved with ${doctor}, on ${spokenDateTime(at)}.`);
      render();
      if ('Notification' in window && Notification.permission === 'default') askNotifications();
    });
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-doc]');
    if (!b) return;
    form.elements.doctor.value = b.dataset.doc;
    form.querySelectorAll('[data-doc]').forEach(x => x.classList.toggle('chosen', x === b));
  });
}

function contactForm(c) {
  const isNew = !c || !c.id;
  openDialog(isNew ? 'Add contact' : 'Edit contact', `
      ${field('name', 'Name', c?.name, 'text', 'required class="notranslate"')}
      ${field('relation', 'Relation (e.g. Son, Daughter, Neighbour)', c?.relation)}
      ${field('phone', 'Phone number (WhatsApp)', c?.phone, 'tel', 'required class="notranslate"')}
      <label class="check"><input type="checkbox" name="sos" ${!c || c.sos ? 'checked' : ''}> 🚨 Send SOS alerts to this person</label>
      <label class="check"><input type="checkbox" name="medAlerts" ${!c || c.medAlerts !== false ? 'checked' : ''}> 💊 Tell this person when I take my medicine</label>`,
    fd => {
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      if (!name) return 'Please enter a name.';
      if (!/\d{3,}/.test(cleanPhone(phone))) return 'Please enter a valid phone number.';
      const item = { id: isNew ? uid() : c.id, name, relation: String(fd.get('relation')).trim(), phone, sos: fd.get('sos') === 'on', medAlerts: fd.get('medAlerts') === 'on' };
      const i = S.contacts.findIndex(x => x.id === item.id);
      if (i >= 0) S.contacts[i] = item;
      else if (S.contacts.length >= MAX_CONTACTS) return `You can save up to ${MAX_CONTACTS} contacts.`;
      else S.contacts.push(item);
      save('contacts');
      Voice.say('Saved ' + name);
      render();
    });
}

/* ---------- backup ---------- */
function exportData() {
  const data = JSON.stringify({ app: 'care-companion', version: 2, ...S, history: LS.get('history', {}) }, null, 2);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = `care-companion-backup-${todayKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function importData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = async () => {
    try {
      const d = JSON.parse(await input.files[0].text());
      if (d.app !== 'care-companion') throw new Error('wrong file');
      for (const k of ['contacts', 'medicines', 'doctors', 'appointments']) if (Array.isArray(d[k])) { S[k] = d[k]; save(k); }
      if (d.settings) { S.settings = Object.assign(S.settings, d.settings); saveSettings(); }
      if (d.history) LS.set('history', d.history);
      toast('Backup restored ✓');
      render();
    } catch { toast('That file is not a Care Companion backup.'); }
  };
  input.click();
}

/* ---------- actions ---------- */
const byId = (list, id) => list.find(x => x.id === id);
function markDose(med, time, value) {
  setTaken(med.id, time, value);
  render();
  if (value) celebrate(med); else Voice.say(`${med.name} marked as not taken.`);
}

const ACTIONS = {
  'auth-tab': el => { auth.tab = el.dataset.tab; render(); $('#authForm input[name=name]')?.focus(); },
  'auth-pick': el => { auth.picked = el.dataset.name; render(); $('#authForm input[name=password]')?.focus(); Voice.say(`Hello ${el.dataset.name}. Please type your password.`); },
  logout: () => logout(),
  'change-pw': () => changePasswordForm(),
  back: () => go('home'),
  go: el => go(el.dataset.to, true),
  help: () => Voice.say(SCREENS[screen].help, { force: true }),
  how: () => Voice.say(SCREENS.home.help + ' ' + COMMANDS_HELP, { force: true }),
  mic: () => listen('Say a command, like "medicine" or "call my son".', handleVoice),
  'voice-toggle': () => toggleVoice(),
  'read-all': () => Voice.say(Speech.all(), { force: true }),
  'read-meds': () => Voice.say(Speech.medicines(), { force: true }),
  notif: () => askNotifications(),
  install: async () => { if (!installPrompt) return; installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; render(); },
  quick: () => quickSheet(),
  'sheet-close': () => closeSheet(),
  'share-text': el => shareText(el.dataset.text),
  lang: el => { if (el.dataset.code === currentLang()) closeSheet(); else setLang(el.dataset.code); },
  'lang-open': () => langSheet(),

  'sos-start': () => startSos(),
  'sos-cancel': () => cancelSos(),

  'alarm-taken': () => {
    const d = alarm.current;
    if (!d.test) { setTaken(d.med.id, d.time, true); render(); }
    nextAlarm();
    celebrate(d.med, { family: !d.test });
  },
  'alarm-snooze': () => {
    const d = alarm.current;
    if (!d.test) snoozeDose(d);
    toast(`⏰ I will remind you again in ${SNOOZE_MIN} minutes.`);
    nextAlarm();
    Voice.say(`Okay. I will remind you again in ${SNOOZE_MIN} minutes.`);
  },
  'alarm-close': () => nextAlarm(),

  'med-add': () => medicineForm(null),
  'med-scan': () => medicineForm(null, { lens: true }),
  'med-empty': el => markEmpty(byId(S.medicines, el.dataset.id)),
  'med-restock': el => {
    const m = byId(S.medicines, el.dataset.id);
    m.empty = false;
    save('medicines');
    toast(`✅ Great! ${m.name} is back in stock.`);
    Voice.say(`Great. ${m.name} is back in stock.`);
    render();
  },
  'order-open': el => orderSheet(byId(S.medicines, el.dataset.id)),
  'med-edit': el => medicineForm(byId(S.medicines, el.dataset.id)),
  'med-del': el => {
    const m = byId(S.medicines, el.dataset.id);
    confirmBox(`Delete <b>${nt(m.name)}</b> and its alarms?`, () => { S.medicines = S.medicines.filter(x => x !== m); save('medicines'); render(); });
  },
  dose: el => {
    const m = byId(S.medicines, el.dataset.id);
    markDose(m, el.dataset.time, !isTaken(m.id, el.dataset.time));
  },

  'appt-add': () => appointmentForm(),
  'appt-del': el => {
    const a = byId(S.appointments, el.dataset.id);
    confirmBox(`Delete the appointment with <b>${nt(a.doctor)}</b>?`, () => { S.appointments = S.appointments.filter(x => x !== a); save('appointments'); render(); });
  },
  past: () => { ui.showPast = !ui.showPast; render(); },
  'doc-add': () => doctorForm(null),
  'doc-edit': el => doctorForm(byId(S.doctors, el.dataset.id)),
  'doc-del': el => {
    const d = byId(S.doctors, el.dataset.id);
    confirmBox(`Delete <b>${nt(d.name)}</b> from your doctors?`, () => { S.doctors = S.doctors.filter(x => x !== d); save('doctors'); render(); });
  },

  'query-mic': () => listen('Say the medicine name.', text => { ui.query = text; render(); }),
  'scan-main': () => pickPhoto($('#scanInputMain'), file =>
    scanPhoto(file, $('#scanAreaMain'), { autoPick: true, onName: n => { ui.query = n; $('#medQuery').value = n; } })),
  'lens-main': () => {
    ui.lensPending = true;
    readCopiedName().then(t => { ui.clipBefore = t; });
    if (matchMedia('(pointer: coarse)').matches) { openGoogleLens(null); return; }
    pickPhoto($('#scanInputMain'), file => {
      // Read the name here too, so the search box fills in on its own.
      scanPhoto(file, $('#scanAreaMain'), { autoPick: true, quiet: true, onName: n => { if (!ui.lensNameUsed) { ui.query = n; const q = $('#medQuery'); if (q) q.value = n; } } });
      openGoogleLens(file);
    });
  },
  'paste-main': async () => {
    const name = await readCopiedName();
    if (!name) { $('#medQuery')?.focus(); toast('📋 Nothing copied yet. In Google Lens, press and hold the medicine name and tap Copy.', 7000); return; }
    ui.query = name; render();
    Voice.say(`${name}. Now press Search on a shop.`);
  },
  'pick-med': el => { ui.query = el.dataset.name; render(); },
  'svc-search': el => {
    const q = ui.query.trim();
    if (!q) { Voice.say('Please type, say, or take a photo of a medicine name first.'); $('#medQuery')?.focus(); return; }
    const s = SERVICES[+el.dataset.i];
    Voice.say(`Searching ${s.name} for ${q}`);
    window.open(s.search(q), '_blank', 'noopener');
  },
  'web-search': () => {
    const q = ui.query.trim();
    if (!q) { Voice.say('Please type, say, or take a photo of a medicine name first.'); $('#medQuery')?.focus(); return; }
    window.open('https://www.google.com/search?q=' + encodeURIComponent(q + ' medicine buy online'), '_blank', 'noopener');
  },
  'share-meds': () => shareText('My medicines:\n' + S.medicines.map(m => `• ${m.name}${m.dose ? ' – ' + m.dose : ''} (${m.times.map(fmtTime).join(', ')})`).join('\n')),

  'contact-add': () => contactForm(null),
  'contact-edit': el => contactForm(byId(S.contacts, el.dataset.id)),
  'contact-del': el => {
    const c = byId(S.contacts, el.dataset.id);
    confirmBox(`Delete <b>${nt(c.name)}</b> from your contacts?`, () => { S.contacts = S.contacts.filter(x => x !== c); save('contacts'); render(); });
  },
  'contact-pick': async () => {
    try {
      const [c] = await navigator.contacts.select(['name', 'tel'], { multiple: false });
      if (c) contactForm({ id: '', name: c.name?.[0] || '', phone: c.tel?.[0] || '', relation: '', sos: true });
    } catch { contactForm(null); }
  },

  'test-voice': () => Voice.say('Hello. This is how I will read your reminders.', { force: true }),
  'test-alarm': () => testAlarm(),
  export: () => exportData(),
  import: () => importData(),
};

document.addEventListener('submit', e => {
  if (e.target.id !== 'authForm') return;
  e.preventDefault();
  submitAuth(e.target);
});

document.addEventListener('click', e => {
  const eye = e.target.closest('[data-pw-toggle]');
  if (eye) {
    const input = eye.parentElement.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
    eye.textContent = input.type === 'password' ? '👁' : '🙈';
    return;
  }
  const sayEl = e.target.closest('[data-say]');
  if (sayEl) Voice.say(sayEl.dataset.say);
  const sentEl = e.target.closest('[data-sent]');
  if (sentEl) { sentEl.classList.add('done'); sentEl.insertAdjacentText('afterbegin', '✓ '); sentEl.removeAttribute('data-sent'); }
  const waEl = e.target.closest('[data-wa-id]');
  if (waEl) { sos.sent[waEl.dataset.waId] = true; setTimeout(render, 600); }
  const orderEl = e.target.closest('[data-ordered]');
  if (orderEl) {
    const m = byId(S.medicines, orderEl.dataset.ordered);
    closeSheet();
    if (m) {
      toast(`🛵 Shop opened. Add ${m.name} to the cart and pay. Come back and tap "I have it again" when it arrives.`, 7000);
      Voice.say(`The shop is open. Add ${m.name} to your cart and pay.`);
    }
  }
  const el = e.target.closest('[data-act]');
  if (!el || el.closest('dialog')) return;
  const fn = ACTIONS[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet();
});
document.addEventListener('input', e => {
  if (e.target.id === 'medQuery') ui.query = e.target.value;
  if (e.target.id === 'langSearch') {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('#sheet .lang').forEach(b => { b.hidden = !!q && !b.dataset.names.includes(q); });
    const all = $('#allLangs');
    if (all) all.open = !!q;
  }
  const k = e.target.dataset?.setting;
  if (k) {
    S.settings[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    saveSettings();
    if (k === 'voice') { if (S.settings.voice) Voice.say('Voice is on.'); else Voice.stop(); }
  }
});

/* Order Medicines: coming back from Google Lens fills the search box with the copied name on its own. */
async function onReturnFromLensMain() {
  if (document.hidden || screen !== 'delivery' || !ui.lensPending || ui.lensChecking) return;
  ui.lensChecking = true;
  try {
    await sleep(300);
    const name = await readCopiedName();
    if (name && name !== ui.clipBefore && name !== ui.query) {
      ui.clipBefore = name;
      ui.lensNameUsed = true;
      ui.query = name;
      const q = $('#medQuery'); if (q) q.value = name;
      toast(`✅ Name from Google Lens: ${name}`, 4000);
      Voice.say(`${name}. Now press Search on a shop.`);
    }
  } finally { ui.lensChecking = false; }
}
window.addEventListener('focus', onReturnFromLensMain);
document.addEventListener('visibilitychange', onReturnFromLensMain);

/* When the user comes back from WhatsApp during an SOS, prompt for the next contact. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  checkReminders();
  if (screen === 'sos' && sos.ready) {
    const next = sosRecipients().find(p => !sos.sent[p.id]);
    if (next) Voice.say(`Now tap the green button to send the alert to ${next.name}.`);
  }
  if (!$('#dlg').open && screen !== 'login') render(); // never wipe a password being typed
});

/* ---------- start ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.go) location.hash = e.data.go; });
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
migrateLangCookie();
loadTranslations(); // English by default; the 🌐 button changes the language
trObserver.observe(document.body, { childList: true, subtree: true });
screen = allowedScreen(location.hash.slice(1));
render();
translateDom(document.body);
if (!SESSION) loadUserNames();
const justLoggedIn = GLOBAL.get('justLoggedIn', null);
if (SESSION && justLoggedIn) {
  GLOBAL.del('justLoggedIn');
  const msg = justLoggedIn === 'register' ? `Welcome, ${SESSION.name}! Your account is ready.` : `Welcome back, ${SESSION.name}!`;
  toast('👋 ' + msg, 4000);
  Voice.say(msg);
}
checkReminders();
setInterval(checkReminders, 20000);
