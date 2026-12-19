'use strict';
// Local display translation only. Never use this on signal names, IDs or stored settings.
const locale = require('./locale.json');
const dict = locale.strings || {};
const language = locale.language || 'en';
const localizedValues = new Set(Object.values(dict));
const cache = new Map();
function getLanguage() { return language; }
const folded = Object.create(null);
Object.keys(dict).forEach((key) => { folded[key.toLowerCase()] = dict[key]; });
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const phrases = Object.keys(dict).filter((s) => s.length >= 4).sort((a, b) => b.length - a.length);
const pattern = new RegExp('(^|[^A-Za-z0-9_./])(' + phrases.map(escape).join('|') + ')(?=$|[^A-Za-z0-9_./])', 'gi');
// TSSID UA 2026-12-19. Protect diagnostic paths and IDs.

function displayUA(s) {
    if (/^\[?\d\d:\d\d:\d\d/.test(s)) {
        s = s.replace(/BACKGROUND\s+Service running; start reason=/g,'Фонова служба працює. Причина запуску: ')
            .replace(/ECU PROFILE\s+none stored/g,'Профіль ЕБУ не збережено')
            .replace(/PROCESS START reason=/g,'Запуск процесу, причина: ').replace(/ at=/g,' час: ')
            .replace(/\(NOT pro.*/g,'(відкриття вікна не підтверджено)')
            .replace(/START CONDITIONS\s+cycle=/g,'Умови запуску, цикл: ')
            .replace(/min vehicle OFF=(\d+)m/g,'мін. час вимкнення: $1 хв')
            .replace(/AUTO\s+/g,'Авто: ').replace(/\(setting\)/g,'(налаштування)')
            .replace(/vehicle/g,'авто').replace(/UNKNOWN/g,'невідомо').replace(/evidence=/g,'ознаки: ')
            .replace(/none/g,'немає').replace(/missing=/g,'бракує: ').replace(/final=/g,'результат: ')
            .replace(/last drive-ready=/g,'остання готовність: ').replace(/last OFF=/g,'вимкнено: ')
            .replace(/\bprocess started: reason=/g,'Запуск, причина: ')
            .replace(/autostart=/g,'автозапуск: ').replace(/cluster at startup=/g,'прилади на старті: ')
            .replace(/lyrics=/g,'текст: ').replace(/kombi=/g,'прилади: ').replace(/switched off/g,'вимкнено')
            .replace(/APP START Ambient Lighting/g,'Запуск підсвічування').replace(/BMW COLORS/g,'Кольори BMW')
            .replace(/BMW PROFILE Optional service/g,'Додаткова служба BMW').replace(/TASU ERROR Error/g,'Помилка TASU')
            .replace(/VEHICLE SIGNAL ERROR/g,'Помилка сигналу авто').replace(/\bpreview\b/g,'емулятор')
            .replace(/CYCLE\s+(?:WAITING|Очікування) FOR VERIFIED IGNITION (?:STATE|ON)/g,'Очікуємо стан запалювання')
            .replace(/MGU uptime=/g,'час роботи MGU: ').replace(/START\s+auto=/g,'Старт, авто: ')
            .replace(/limit=/g,'межа: ').replace(/loaded=defaults/g,'типові параметри').replace(/data=/g,'дані: ')
            .replace(/\btrue\b/g,'так').replace(/\bfalse\b/g,'ні').replace(/\bOFF\b/g,'вимк.');
    }
    if (/^Очікуємо швидкість і оберти \(no complete/.test(s)) return 'Очікуємо швидкість і оберти';
    if (/^Немає IP у Wi-Fi BMW:/.test(s)) return 'Немає IP у Wi-Fi BMW';

    return s.replace(/^Waiting for real speed.*/i,'Очікуємо швидкість і оберти')
        .replace(/No BMW Wi-Fi (?:IP|Адреса)/g,'Немає IP у Wi-Fi BMW')
        .replace(/невідомо yet/gi,'Ще невідомо').replace(/VIN \(type Деталь\)/g,'VIN (тип авто)')
        .replace(/MASTER Система/gi,'MASTER SYSTEM').replace(/MEGA Рух/gi,'MEGA DRIVE')
        .replace(/Натисніть START SOUND/g,'Натисніть «Увімкнути звук»')
        .replace(/Деталі in Log/g,'Подробиці в журналі').replace(/\(legacy\)/g,'(старий)')
        .replace(/\b(?:brisk|gentle)\b/gi,m=>m.toLowerCase()==='gentle'?'Плавно':'Різко')
        .replace(/ is best\./g,' — найкраще.').replace(/\(cut-off\)/g,'(без подачі пального)')
        .replace(/\bat (?=\d)/g,'за ').replace(/\buphill\b/g,'угору').replace(/\bdownhill\b/g,'униз')
        .replace(/\brotors\b/g,'ротори').replace(/\bCYL\b/g,'цил.')
        .replace(/\bunknown\b/g,'невідомо').replace(/\bidle\b/g,'очікування')
        .replace(/connect ENOENT /g,'Немає з’єднання з ')
        .replace(/\b(\d[\d.,]*) *(rpm|hp|mph|km\/h|l\/100 km|km|ml|kg|ms|min|s|Nm|dB|kHz|KB|MB)\b/g,
          (_,v,u)=>v+' '+({rpm:'об/хв',hp:'к.с.',mph:'милі/год','km/h':'км/год','l/100 km':'л/100 км',km:'км',ml:'мл',kg:'кг',ms:'мс',min:'хв',s:'с',Nm:'Н·м',dB:'дБ',kHz:'кГц',KB:'КБ',MB:'МБ'})[u]);
}

function t(value) {
    if (language === 'uk' && typeof value === 'string' && /^\[?\d\d:\d\d:\d\d/.test(value)) return displayUA(value);

    if (typeof value === 'string' && /(?:https?:\/\/|\/(?:run|var|home|tmp)\/|de\.bmw\.|\.json\b)/.test(value) && !Object.prototype.hasOwnProperty.call(dict,value.trim())) return value;

    const s = String(value == null ? '' : value);
    if (language === 'en') return s;
    if (!/[A-Za-z]/.test(s)) return s; // numeric telemetry / already translated labels: hot path
    if (s.trim() === 'rpm') return language === 'uk' ? 'об/хв' : s; // preserve the physical unit; uppercase RPM headings may translate
    if (cache.has(s)) return cache.get(s);
    const key = s.trim();
    if (localizedValues.has(key)) return s;
    let out;
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
        out = s.slice(0, s.indexOf(key)) + dict[key] + s.slice(s.indexOf(key) + key.length);
    } else if (Object.prototype.hasOwnProperty.call(folded, key.toLowerCase())) {
        out = s.slice(0, s.indexOf(key)) + folded[key.toLowerCase()] + s.slice(s.indexOf(key) + key.length);
    } else {
        // Short words need context: "min 70" is a minimum, "12 min" is minutes.
        out = language === 'zh-CN' ? s.replace(/\bmin(?=\s+-?\d)/g, '最小').replace(/\bmax(?=\s+-?\d)/g, '最大')
            .replace(/\bAVG(?=\s+[+-]?\d)/g, '平均').replace(/\bACC\b/g, '加速') : s;
        out = out.replace(pattern, (_, before, word) => before + (dict[word] || folded[word.toLowerCase()]));
    }
    if (cache.size >= 2048) cache.clear();
    if (language === 'uk') out = displayUA(out);
    cache.set(s, out);
    return out;
}
module.exports = { displayUA, t, dict, getLanguage };
