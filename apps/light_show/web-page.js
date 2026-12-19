'use strict';
// The phone page. One HTML document with inline CSS/JS; the 3D car is car3d.js itself.
const fs = require('fs');
const path = require('path');

let car3d = '';
try { car3d = fs.readFileSync(path.join(__dirname, 'car3d.js'), 'utf8').replace(/^'use strict';\s*/, ''); }
catch (_) { car3d = 'window.Car3D=null;'; }

const CSS = `
:root{--bg:#07090d;--panel:#11151c;--line:#232a35;--text:#e9eef6;--dim:#8a95a6;--accent:#2f8bff;--ok:#36d07a;--warn:#ffb020;--bad:#ff4d4d}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--text);font:15px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
header{position:sticky;top:0;z-index:5;background:linear-gradient(#07090df2,#07090dd9);backdrop-filter:blur(8px);padding:12px 16px 8px;display:flex;align-items:center;gap:10px}
header h1{font-size:19px;margin:0;font-weight:650;letter-spacing:.2px;flex:1}
.pill{font-size:12px;padding:4px 10px;border-radius:99px;background:var(--panel);border:1px solid var(--line);color:var(--dim);white-space:nowrap}
.pill.ok{color:var(--ok);border-color:#1e5b39}.pill.warn{color:var(--warn);border-color:#6a4b10}.pill.bad{color:var(--bad);border-color:#6a1d1d}
#stage{position:relative;height:250px;margin:0 8px;border-radius:18px;background:radial-gradient(ellipse at 50% 70%,#1a2433 0,#0b0f15 70%);overflow:hidden;touch-action:none}
#car-preview{width:100%;height:100%;display:block}
#runinfo{margin:8px 16px 0;font-size:13px;color:var(--dim)}
#bar{height:3px;background:#1d2532;border-radius:2px;margin-top:6px;overflow:hidden}#bar i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s}
.main{display:flex;gap:10px;padding:12px 16px}
button{font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer}
button:active{transform:scale(.98)}
button.primary{background:var(--accent);border-color:var(--accent);font-weight:650}
#diaglog{box-sizing:border-box;width:100%;height:50vh;white-space:pre-wrap;overflow:auto;background:#131821;color:inherit;padding:10px}
#runtext,#rec{overflow-wrap:anywhere}
button.stop{background:#3a1012;border-color:#7a2025;color:#ffd6d6;font-weight:650}
button:disabled{opacity:.4}
.main button{flex:1;padding:14px;font-size:16px}
nav{display:flex;gap:6px;padding:0 16px 8px;position:sticky;top:52px;background:var(--bg);z-index:4}
nav button{flex:1;padding:9px;border-radius:10px;color:var(--dim)}nav button.on{color:var(--text);border-color:var(--accent);background:#0f1b2c}
section{padding:4px 16px 40px;display:none}section.on{display:block}
h2{font-size:13px;text-transform:uppercase;letter-spacing:1px;color:var(--dim);margin:18px 0 8px;font-weight:600}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;text-align:left}
.card b{display:block;font-size:15px;margin-bottom:3px}.card span{font-size:12.5px;color:var(--dim)}
.card.on{border-color:var(--accent);background:#0f1b2c}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chips button{padding:7px 11px;border-radius:99px;font-size:13.5px}.chips button.on{border-color:var(--accent);background:#0f1b2c}
.row{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;margin-bottom:6px}
.row .dot{width:12px;height:12px;border-radius:50%;flex:none;box-shadow:0 0 8px currentColor}
.row .t{flex:1;min-width:0}.row .t b{display:block;font-weight:560;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.row .t span{font-size:12px;color:var(--dim)}
.row.off{opacity:.45}
.row button{padding:7px 10px;font-size:13px;border-radius:9px}
.num{min-width:26px;text-align:center;font-weight:700;color:var(--accent)}
.st{font-size:11.5px;padding:2px 7px;border-radius:99px;border:1px solid var(--line);color:var(--dim)}
.st.visible{color:var(--ok);border-color:#1e5b39}.st.noise{color:var(--bad);border-color:#6a1d1d}
.ask{display:flex;gap:6px;margin:-2px 0 8px 24px;flex-wrap:wrap}.ask button{font-size:12.5px;padding:6px 9px}
.note{font-size:13px;color:var(--dim);margin:6px 0}.note.warn{color:var(--warn)}.note.bad{color:var(--bad)}
.unit{display:flex;gap:10px;font-size:13.5px;padding:8px 0;border-bottom:1px solid var(--line)}.unit code{color:var(--dim);min-width:44px}.unit .s{margin-left:auto;font-size:12px}
label.sw{display:flex;align-items:center;gap:10px;margin:10px 0}
#toast{position:fixed;left:16px;right:16px;bottom:16px;background:#1b2330;border:1px solid var(--line);border-radius:12px;padding:12px;display:none;z-index:9}
`;

const SCRIPT = `
var $=function(s){return document.querySelector(s)};var T=new URLSearchParams(location.search).get('t');
var S=null,readingLog=false,tab='shows',yaw=0.75,pitch=-0.32,drag=null,showAll=false;
function api(p,b){return fetch(p+'?t='+encodeURIComponent(T),b===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function toast(m){var t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display='none'},3500)}
function act(p,b){return api(p,b).then(function(r){if(r&&r.ok===false)toast(r.error||'Відхилено');poll();return r}).catch(function(){toast('No connection to the car')})}
var ukText={"Light Flasher": "Стробоскопи", "Light Show": "Світлове шоу", "Ready": "Готово", "Start flash pattern": "Запустити спалахи", "Stop": "Зупинити", "Restore normal lights": "Відновити штатне світло", "Settings": "Налаштування", "Saved flash settings": "Параметри спалахів", "Lever hold range": "Час утримання важеля", "Service / diagnostics": "Сервіс і діагностика", "Back": "Назад", "Service status": "Стан служби", "Last operation": "Остання дія", "Lever signal and hold time": "Сигнал і час утримання", "Diagnostic Logs": "Журнал діагностики", "Save diagnostic report": "Зберегти звіт", "Advanced tests": "Додаткові тести", "Lever status": "Стан важеля", "Storage folder": "Тека звітів", "JSON files": "Файли JSON", "Recent entries": "Останні записи", "Older entries": "Старіші записи", "Newer entries": "Новіші записи", "Refresh": "Оновити", "Export diagnostic report (JSON)": "Експорт звіту (JSON)", "Read-only test status": "Перевірка без запису", "Check BDC connection": "Зв’язок із BDC", "Record stalk status (60 s)": "Запис сигналу важеля (60 с)", "Stop recording": "Зупинити запис", "Read FLM light status": "Стан фар FLM", "Enable flash control": "Дозволити спалахи", "Flash pattern": "Режим спалахів", "Requested flash interval": "Інтервал спалахів", "Run length (time or cycles)": "Тривалість або цикли", "Fast mode (PWM 0)": "Швидкий режим (ШІМ 0)", "Start via high-beam stalk": "Запуск важелем дальнього світла", "Stalk trigger in background": "Важіль у фоновому режимі", "Lever hold minimum": "Мін. час утримання", "Lever hold maximum": "Макс. час утримання", "Enable diagnostic mode (no lamp commands)": "Діагностика без керування фарами", "Background status monitor (read only)": "Фоновий моніторинг", "Alternate L/R": "Почергово", "Double L/R": "Подвійні", "Triple L/R": "Потрійні", "Both together": "Одночасно", "Flash control disabled": "Спалахи вимкнено", "Waiting for connection": "Очікування зв’язку", "Locked - use Restore normal lights": "Блокування. Відновіть штатне світло", "Locked - waiting for automatic recovery": "Очікування відновлення", "Working...": "Працює…", "Finished": "Завершено", "Lights released": "Керування повернуто", "Connection available": "Зв’язок є", "Connection unavailable": "Немає зв’язку", "Waiting for current vehicle speed": "Немає даних про швидкість", "Vehicle must be stationary": "Зупиніть автомобіль", "Select P (Park)": "Виберіть P", "Start show": "Запуск", "Next page": "Далі", "Previous focus": "Попередній пункт", "Next focus": "Наступний пункт", "Activate focus": "Вибрати", "Test: headlamp modules ignore bus messages during shows (28 02 01)": "Тест ігнорування повідомлень шини фарами (28 02 01)", "Show": "Шоу", "Lights": "Світло", "Vehicle": "Автомобіль", "Diagnostics": "Діагностика", "LOCKED": "БЛОКОВАНО", "PARKED": "СТОЯНКА", "NOT IN P": "ПОТРІБЕН P", "READY": "ГОТОВО", "ERROR": "ПОМИЛКА", "STOPPING": "ЗУПИНКА", "RUNNING": "ПРАЦЮЄ", "SHOW RUNNING": "ШОУ ТРИВАЄ", "EFFECT": "ЕФЕКТ", "STEP": "КРОК", "PAUSE": "ПАУЗА", "REPEAT": "ПОВТОРИ", "LED BRIGHTNESS": "ЯСКРАВІСТЬ LED", "none": "немає", "Wig-Wag": "Почергово", "Dual Flash": "Подвійний спалах", "Chase": "Біжуче світло", "Knight Rider": "Маятник", "Front-to-Rear Wave": "Хвиля", "All Flash": "Усі разом", "Alternating": "Через одну", "Heartbeat": "Пульс", "Sparkle": "Іскри", "Left side, then right side": "Лівий бік, потім правий", "Two flashes left, two flashes right": "Двічі ліворуч, двічі праворуч", "One lamp after another, in your order": "У вибраному порядку", "Runs through your order and back": "По черзі туди й назад", "Front lamps, side, then rear": "Спереду, збоку й позаду", "Everything selected flashes together": "Усі вибрані вогні одночасно", "Odd and even lamps take turns": "Парні й непарні по черзі", "Two quick pulses, then a pause": "Два спалахи й пауза", "Random single lamps": "По одному у випадковому порядку", "No lights picked yet: test lights under LIGHTS and add them to the show.": "Перевірте вогні на вкладці «Світло» й додайте їх до шоу.", "Clear lights": "Очистити", "Playing...": "Триває…", "Position": "Положення", "Availability": "Доступність", "Test status": "Перевірка", "All": "Усі", "Front": "Спереду", "Side": "Збоку", "Rear": "Позаду", "Visible": "Видно", "Not tested": "Не перевірено", "No visible effect": "Не видно", "Noise": "Шум", "Controllable": "Доступні", "Unavailable": "Недоступні", "No lights match the selected filters.": "За цими фільтрами вогнів немає.", "Park in P to scan the vehicle for available lights.": "Для пошуку вогнів зупиніться й виберіть P.", "Reset filters": "Скинути фільтри", "WHAT DID YOU SEE AND HEAR?": "РЕЗУЛЬТАТ ТЕСТУ", "Lit, quiet": "Світить тихо", "Nothing": "Нічого", "Tested: it lit up without noise. Add it to the show or test again.": "Світить без шуму. Додайте до шоу або перевірте ще раз.", "Test it once while you watch the car. Only lights that lit up without unusual noise can join a show.": "Перевірте світло. Додавайте лише вогні, що світять без стороннього шуму.", "Test": "Тест", "Remove": "Зняти", "Add to show": "До шоу", "Rename": "Назвати", "Test while parked in P. Keep the area in front of the car clear.": "Тестуйте лише на стоянці в P. Перед авто не має бути людей.", "EXTERIOR LIGHT CONTROL UNITS": "БЛОКИ ОСВІТЛЕННЯ", "Not scanned yet. The scan asks every control unit for its identity (22 F1 50, read-only). Nothing is switched.": "Сканування зчитує дані блоків без увімкнення фар.", "ALL CONTROL UNITS": "УСІ БЛОКИ", "The list appears after the scan.": "Список з’явиться після сканування.", "Last seen": "Востаннє", "No identity": "Блок не визначено", "On": "Увімкнено", "Off": "Вимкнено", "Park in P to scan. The scan only reads identities and vehicle order.": "Для зчитування даних блоків і комплектації виберіть P.", "Scanning...": "Пошук…", "Scan again": "Повторити", "Scan vehicle": "Сканувати", "Swipe or focus the scroll bar to read the report.": "Прокрутіть звіт для перегляду.", "Export report": "Зберегти звіт", "Gateway (0x10)": "Шлюз (0x10)", "Body controller (0x40)": "Блок кузова (0x40)", "Headlamp left (0x43)": "Ліва фара (0x43)", "Headlamp right (0x44)": "Права фара (0x44)", "Rear light modules": "Задні ліхтарі", "Fast": "Швидко", "OEM beam ON": "Дальнє світло ввімкнено", "Start unknown": "Початок невідомий", "Pull detected": "Важіль потягнуто", "Released / OEM beam OFF": "Важіль відпущено, дальнє вимкнено", "No current OEM beam signal": "Немає сигналу дальнього світла", "Invalid lever range: minimum must not exceed maximum": "Мінімальний час перевищує максимальний", "Cleanup acknowledged": "Відновлення підтверджено", "Auto report saved": "Автозвіт збережено", "Background log save failed": "Не вдалося зберегти фоновий журнал", "Phone": "Телефон", "PHONE": "ТЕЛЕФОН", "NO LINK": "НЕМАЄ ЗВ’ЯЗКУ", "CONTROL THE LIGHTS FROM YOUR PHONE": "КЕРУВАННЯ З ТЕЛЕФОНА", "Scan with the phone camera": "Скануйте камерою телефона", "Waiting for the network": "Очікування мережі", "Join the car's Wi-Fi hotspot with the phone": "Підключіть телефон до Wi-Fi авто", "Firewall helper mgu-light-net": "Служба mgu-light-net", "Light Show phone server": "Сервер пульта", "Phone connected": "Телефон підключено", "now": "зараз", "scan the code": "скануйте код", "listening": "працює", "waiting": "очікування", "starting": "запуск", "The phone page shows the same lights, tests and effects as this screen, with a 3D car you can turn. Every command still needs P and standstill. The code changes with every start of the app.": "На телефоні доступні ті самі вогні, тести й ефекти. 3D-модель можна обертати. Команди діють лише на стоянці в P. Код змінюється з кожним запуском.", "No Internet needed: the phone talks to the head unit over the car Wi-Fi.": "Інтернет не потрібен. Телефон підключається до мультимедіа через Wi-Fi авто.", "On: test - headlamps ignore car messages": "Увімк. · Фари ігнорують команди авто", "Off: test - headlamps ignore car messages": "Вимк. · Ігнорування команд авто", "Test option (like BimmerLight, 28 02 01): during a show the headlamp modules ignore the car's own light requests; normal communication returns at the end. SUPPORTED = tested in a car, FROM BMW DATA = from the BMW PRG.": "У тесті BimmerLight (28 02 01) фари ігнорують команди авто до кінця шоу. «Підтримується» — перевірено на авто. «Дані BMW» — з файлу PRG.", "Connecting": "Підключення", "Connecting to the car...": "Підключення до авто…", "STOP": "СТОП", "Shows": "Шоу", "Car": "Авто", "Effect": "Ефект", "Lights in this show": "Вогні шоу", "Step time": "Тривалість кроку", "Pause between steps": "Пауза між кроками", "Repeat": "Повтори", "Headlamp LED brightness": "Яскравість світлодіодів фар", "Scan control units": "Сканувати блоки", "Download report": "Завантажити звіт", "All control units": "Усі блоки", "Lit up, quiet": "Світить без шуму", "Lit + noise": "Світить із шумом", "Only noise": "Лише шум", "Offline": "Немає зв’язку", "Not ready": "Не готово", "Add": "Додати", "Refused": "Відхилено", "No scan yet. It runs by itself once the car is parked in P, or press the button. It only reads the identity of every control unit.": "Сканування ще не було. Воно почнеться автоматично на стоянці в P або після натискання кнопки. Зчитуються лише ідентифікатори блоків.", "Left headlamp, all LEDs": "Ліва фара, усі LED", "Left headlamp LED 1": "Ліва фара LED 1", "Left headlamp LED 2": "Ліва фара LED 2", "Left headlamp LED 3": "Ліва фара LED 3", "Left headlamp LED 4": "Ліва фара LED 4", "Left headlamp LED 5": "Ліва фара LED 5", "Left headlamp LED 6": "Ліва фара LED 6", "Left headlamp LED 7": "Ліва фара LED 7", "Left headlamp LED 8": "Ліва фара LED 8", "Left headlamp LED 9": "Ліва фара LED 9", "Left headlamp LED 10": "Ліва фара LED 10", "Left headlamp LED 11": "Ліва фара LED 11", "Left headlamp LED 12": "Ліва фара LED 12", "Left headlamp LED 13": "Ліва фара LED 13", "Left headlamp LED 14": "Ліва фара LED 14", "Left headlamp LED 15": "Ліва фара LED 15", "Left headlamp LED 16": "Ліва фара LED 16", "Left headlamp LED 17": "Ліва фара LED 17", "Left headlamp LED 18": "Ліва фара LED 18", "Left headlamp LED 19": "Ліва фара LED 19", "Left headlamp LED 20": "Ліва фара LED 20", "Left headlamp LED 21": "Ліва фара LED 21", "Left headlamp LED 22": "Ліва фара LED 22", "Left headlamp LED 23": "Ліва фара LED 23", "Left headlamp LED 24": "Ліва фара LED 24", "Left headlamp LED 25": "Ліва фара LED 25", "Left headlamp LED 26": "Ліва фара LED 26", "Left headlamp LED 27": "Ліва фара LED 27", "Left headlamp LED 28": "Ліва фара LED 28", "Left headlamp LED 29": "Ліва фара LED 29", "Left headlamp LED 30": "Ліва фара LED 30", "Left headlamp LED 31": "Ліва фара LED 31", "Left headlamp LED 32": "Ліва фара LED 32", "Left headlamp LED 33": "Ліва фара LED 33", "Left headlamp LED 34": "Ліва фара LED 34", "Left headlamp LED 35": "Ліва фара LED 35", "Left headlamp LED 36": "Ліва фара LED 36", "Left headlamp LED 37": "Ліва фара LED 37", "Left headlamp LED 38": "Ліва фара LED 38", "Left headlamp LED 39": "Ліва фара LED 39", "Left headlamp LED 40": "Ліва фара LED 40", "Left headlamp LED 41": "Ліва фара LED 41", "Left headlamp LED 42": "Ліва фара LED 42", "Left headlamp LED 43": "Ліва фара LED 43", "Left headlamp LED 44": "Ліва фара LED 44", "Left headlamp LED 45": "Ліва фара LED 45", "Left headlamp LED 46": "Ліва фара LED 46", "Left headlamp LED 47": "Ліва фара LED 47", "Left headlamp LED 48": "Ліва фара LED 48", "Left headlamp LED 49": "Ліва фара LED 49", "Left headlamp LED 50": "Ліва фара LED 50", "Left headlamp LED 51": "Ліва фара LED 51", "Left headlamp LED 52": "Ліва фара LED 52", "Left headlamp LED 53": "Ліва фара LED 53", "Left headlamp LED 54": "Ліва фара LED 54", "Left headlamp LED 55": "Ліва фара LED 55", "Left headlamp LED 56": "Ліва фара LED 56", "Left headlamp LED 57": "Ліва фара LED 57", "Left headlamp LED 58": "Ліва фара LED 58", "Left headlamp LED 59": "Ліва фара LED 59", "Left headlamp LED 60": "Ліва фара LED 60", "Left headlamp LED 61": "Ліва фара LED 61", "Left headlamp LED 62": "Ліва фара LED 62", "Left headlamp LED 63": "Ліва фара LED 63", "Left headlamp LED 64": "Ліва фара LED 64", "Right headlamp, all LEDs": "Права фара, усі LED", "Right headlamp LED 1": "Права фара LED 1", "Right headlamp LED 2": "Права фара LED 2", "Right headlamp LED 3": "Права фара LED 3", "Right headlamp LED 4": "Права фара LED 4", "Right headlamp LED 5": "Права фара LED 5", "Right headlamp LED 6": "Права фара LED 6", "Right headlamp LED 7": "Права фара LED 7", "Right headlamp LED 8": "Права фара LED 8", "Right headlamp LED 9": "Права фара LED 9", "Right headlamp LED 10": "Права фара LED 10", "Right headlamp LED 11": "Права фара LED 11", "Right headlamp LED 12": "Права фара LED 12", "Right headlamp LED 13": "Права фара LED 13", "Right headlamp LED 14": "Права фара LED 14", "Right headlamp LED 15": "Права фара LED 15", "Right headlamp LED 16": "Права фара LED 16", "Right headlamp LED 17": "Права фара LED 17", "Right headlamp LED 18": "Права фара LED 18", "Right headlamp LED 19": "Права фара LED 19", "Right headlamp LED 20": "Права фара LED 20", "Right headlamp LED 21": "Права фара LED 21", "Right headlamp LED 22": "Права фара LED 22", "Right headlamp LED 23": "Права фара LED 23", "Right headlamp LED 24": "Права фара LED 24", "Right headlamp LED 25": "Права фара LED 25", "Right headlamp LED 26": "Права фара LED 26", "Right headlamp LED 27": "Права фара LED 27", "Right headlamp LED 28": "Права фара LED 28", "Right headlamp LED 29": "Права фара LED 29", "Right headlamp LED 30": "Права фара LED 30", "Right headlamp LED 31": "Права фара LED 31", "Right headlamp LED 32": "Права фара LED 32", "Right headlamp LED 33": "Права фара LED 33", "Right headlamp LED 34": "Права фара LED 34", "Right headlamp LED 35": "Права фара LED 35", "Right headlamp LED 36": "Права фара LED 36", "Right headlamp LED 37": "Права фара LED 37", "Right headlamp LED 38": "Права фара LED 38", "Right headlamp LED 39": "Права фара LED 39", "Right headlamp LED 40": "Права фара LED 40", "Right headlamp LED 41": "Права фара LED 41", "Right headlamp LED 42": "Права фара LED 42", "Right headlamp LED 43": "Права фара LED 43", "Right headlamp LED 44": "Права фара LED 44", "Right headlamp LED 45": "Права фара LED 45", "Right headlamp LED 46": "Права фара LED 46", "Right headlamp LED 47": "Права фара LED 47", "Right headlamp LED 48": "Права фара LED 48", "Right headlamp LED 49": "Права фара LED 49", "Right headlamp LED 50": "Права фара LED 50", "Right headlamp LED 51": "Права фара LED 51", "Right headlamp LED 52": "Права фара LED 52", "Right headlamp LED 53": "Права фара LED 53", "Right headlamp LED 54": "Права фара LED 54", "Right headlamp LED 55": "Права фара LED 55", "Right headlamp LED 56": "Права фара LED 56", "Right headlamp LED 57": "Права фара LED 57", "Right headlamp LED 58": "Права фара LED 58", "Right headlamp LED 59": "Права фара LED 59", "Right headlamp LED 60": "Права фара LED 60", "Right headlamp LED 61": "Права фара LED 61", "Right headlamp LED 62": "Права фара LED 62", "Right headlamp LED 63": "Права фара LED 63", "Right headlamp LED 64": "Права фара LED 64"};
function esc(s){if(Object.prototype.hasOwnProperty.call(ukText,s))s=ukText[s];return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function poll(){api('/api/state').then(function(s){S=s;render()}).catch(function(){$('#conn').className='pill bad';$('#conn').textContent='Немає зв’язку'})}
setInterval(poll,800);poll();
function render(){
 if(!S)return;var r=S.runner,g=S.guard;
 var alert=r.recoveryPending||r.state==='ERROR'||r.state==='STOPPING';
 $('#conn').className='pill '+(alert?'bad':r.busy?'warn':g.ok?'ok':'bad');
 $('#conn').textContent=alert||r.busy?r.state:g.ok?'ГОТОВО':'Не готово';
 var p=r.progress;$('#runtext').textContent=r.busy?(r.title+(r.note&&r.note!==r.title?' - '+r.note:'')+(p?' ('+p.step+'/'+p.steps+')':'')):(alert||g.ok?r.note:g.reason);
 $('#bar i').style.width=p?Math.round(100*p.step/p.steps)+'%':'0';
 $('#go').disabled=r.busy||r.recoveryPending||!g.ok||!S.plan||!!S.plan.error;$('#stop').disabled=!r.busy&&!r.recoveryPending;
 if(tab==='shows')renderShows();if(tab==='lights')renderLights();if(tab==='car')renderCar();if(tab==='diagnostics')renderDiagnostics();
}
function chips(el,list,cur,key,fmt){el.innerHTML=list.map(function(v){return '<button class="'+(v===cur?'on':'')+'" data-v="'+v+'">'+fmt(v)+'</button>'}).join('');
 Array.prototype.forEach.call(el.children,function(b){b.onclick=function(){var c={};c[key]=Number(b.dataset.v);save(c)}})}
function save(c){return act('/api/save',c)}
function renderShows(){
 var c=S.config;$('#effects').innerHTML=S.effects.map(function(e){return '<button class="card'+(e.id===c.effect?' on':'')+'" data-e="'+e.id+'"><b>'+esc(e.name)+'</b><span>'+esc(e.text)+'</span></button>'}).join('');
 Array.prototype.forEach.call($('#effects').children,function(b){b.onclick=function(){save({effect:b.dataset.e})}});
 chips($('#step'),S.options.stepMs,c.stepMs,'stepMs',function(v){return v+' ms'});
 chips($('#gap'),S.options.gapMs,c.gapMs,'gapMs',function(v){return v?v+' ms':'none'});
 chips($('#cycles'),S.options.cycles,c.cycles,'cycles',function(v){return v+'x'});
 chips($('#pwm'),S.options.pwm,c.pwm,'pwm',function(v){return v+'%'});
 var n=c.selection.length,pl=S.plan;
 $('#sel').innerHTML=n?n+' lights selected: '+c.selection.map(function(id){var l=S.lamps.find(function(x){return x.id===id});return esc(l?l.short:id)}).join(', '):'No lights selected yet. Test lights under <b>Світло</b> and add the ones you want.';
 $('#clear').hidden=!n;$('#clear').disabled=S.runner.busy;
 $('#plan').innerHTML=pl?(pl.error?'<div class="note bad">'+esc(pl.error)+'</div>':'<div class="note">'+pl.steps+' steps, about '+Math.round(pl.estimateMs/1000)+' s (the car can be slower)</div>'+pl.notes.map(function(x){return '<div class="note warn">'+esc(x)+'</div>'}).join('')):'';
}
function renderLights(){
 var groups={front:'Front',side:'Side',rear:'Rear'},h='',sel=S.config.selection;
 var canTest=S.guard.ok&&!S.runner.busy&&!S.runner.recoveryPending;
 Object.keys(groups).forEach(function(gk){var ls=S.lamps.filter(function(l){return l.group===gk&&(showAll||l.available)});if(!ls.length)return;h+='<h2>'+groups[gk]+'</h2>';
  ls.forEach(function(l){var i=sel.indexOf(l.id);
   h+='<div class="row'+(l.available?'':' off')+'"><span class="dot" style="color:'+l.hex+';background:'+l.hex+'"></span><div class="t"><b>'+esc(l.label)+'</b><span>'+(l.available?'<span class="st '+l.status+'">'+esc(l.statusText)+'</span> '+esc(l.module+(l.experimental?' - experimental':'')):esc(l.why))+'</span></div>';
   if(l.available)h+='<button data-a="test" data-id="'+l.id+'"'+(canTest?'':' disabled')+'>Тест</button>';
   if(i>=0||(l.available&&l.status==='visible'))h+='<button data-a="sel" data-id="'+l.id+'">'+(i>=0?'Зняти':'Додати')+'</button>';
   h+='</div>';
   if(!S.runner.busy&&S.lastTested===l.id)h+='<div class="ask"><button data-a="obs" data-r="visible" data-id="'+l.id+'">Світить без шуму</button><button data-a="obs" data-r="none" data-id="'+l.id+'">Нічого</button><button data-a="obs" data-r="noise" data-id="'+l.id+'">Світить із шумом</button><button data-a="obs" data-r="silentNoise" data-id="'+l.id+'">Лише шум</button><button data-a="name" data-id="'+l.id+'">Назвати</button></div>';
  })});
 $('#lamps').innerHTML=h||'<div class="note">Ще немає вогнів. Запустіть сканування на вкладці <b>Авто</b>.</div>';
 Array.prototype.forEach.call($('#lamps').querySelectorAll('button'),function(b){b.onclick=function(){var id=b.dataset.id,a=b.dataset.a;
  if(a==='test'){act('/api/test',{lamp:id})}
  if(a==='sel'){act('/api/toggle',{lamp:id})}
  if(a==='obs'){act('/api/observe',{lamp:id,result:b.dataset.r})}
  if(a==='name'){var v=prompt('Назва вогню (порожньо — стандартна)','');if(v!==null)act('/api/name',{lamp:id,name:v})}
 }});
}
function renderCar(){
 var p=S.profile,h='';
 if(!p)h='<div class="note">Сканування ще не було. Воно почнеться автоматично на стоянці в P або після натискання кнопки. Зчитуються лише ідентифікатори блоків.</div>';
 else{h+='<div class="note">'+esc(p.summary)+' - '+new Date(p.at).toLocaleString()+'</div>';
  if(p.order)h+='<div class="note">Комплектація: '+esc(p.order.hints.length?p.order.hints.join(', '):p.order.codes.length+' кодів опцій')+'</div>';
  h+=p.units.filter(function(u){return u.light}).map(function(u){return '<div class="unit"><code>'+u.addressHex+'</code><div><b>'+esc(u.name||'Unknown '+(u.index||''))+'</b><br><span class="note">'+esc(u.light)+'</span></div><span class="s">'+esc(u.supportText||'')+'</span></div>'}).join('');
  h+='<h2>Усі блоки</h2>'+p.units.map(function(u){return '<div class="unit"><code>'+u.addressHex+'</code><span>'+esc(u.name||u.index||'немає даних')+'</span><span class="s note">'+esc(u.role||'')+'</span></div>'}).join('');}
 $('#units').innerHTML=h;$('#comm').checked=!!S.commOff;$('#comm').disabled=S.runner.busy;
 $('#scan').disabled=S.runner.busy||S.runner.recoveryPending||!S.guard.ok;
 $('#rec').textContent=S.runner.recoveryPending?S.runner.note:'';
}
function renderDiagnostics(){
 if(readingLog)return;readingLog=true;
 api('/api/diagnostics').then(function(r){
  var field=$('#diaglog');if(r.text!==undefined&&field.value!==r.text){var top=field.scrollTop;field.value=r.text;field.scrollTop=top}
 },function(){toast('Could not read diagnostics')}).then(function(){readingLog=false});
}
$('#diag-download').href='/api/diagnostics?t='+encodeURIComponent(T)+'&download=1';
document.querySelectorAll('nav button').forEach(function(b){b.onclick=function(){tab=b.dataset.t;document.querySelectorAll('nav button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('section').forEach(function(s){s.classList.toggle('on',s.id===tab)});render()}});
$('#go').onclick=function(){act('/api/show',{})};$('#stop').onclick=function(){act('/api/stop',{})};
$('#clear').onclick=function(){save({selection:[]})};
$('#scan').onclick=function(){toast('Scanning - this takes a few seconds');act('/api/scan',{})};
$('#comm').onchange=function(){act('/api/commoff',{on:$('#comm').checked})};
$('#all').onchange=function(){showAll=$('#all').checked;render()};
var cv=$('#car-preview'),cx=cv.getContext('2d');
function frame(){var w=cv.clientWidth,h=cv.clientHeight,dp=window.devicePixelRatio||1;if(cv.width!==w*dp){cv.width=w*dp;cv.height=h*dp}
 cx.setTransform(dp,0,0,dp,0,0);cx.clearRect(0,0,w,h);if(!drag)yaw+=0.004;
 if(window.Car3D&&S){var act2=S.runner.active,sel=S.config.selection,lamps=S.lamps.filter(function(l){return l.available}).map(function(l){return{points:l.points,hex:l.hex,on:act2.indexOf(l.id)>=0,dim:sel.indexOf(l.id)<0}});
  Car3D.render({poly:function(p,c){cx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+c[3]/255+')';cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)cx.lineTo(p[i][0],p[i][1]);cx.closePath();cx.fill();cx.strokeStyle=cx.fillStyle;cx.stroke()},
   dot:function(x,y,r,c){cx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+c[3]/255+')';cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}},{x:0,y:0,w:w,h:h,yaw:yaw,pitch:pitch},lamps)}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,yaw:yaw,pitch:pitch};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',function(e){if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*0.01;pitch=Math.max(-0.9,Math.min(0.1,drag.pitch-(e.clientY-drag.y)*0.006))});
cv.addEventListener('pointerup',function(){drag=null});
`;

module.exports = `<!doctype html><html lang="uk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#07090d">
<title>Світлове шоу</title><style>${CSS}</style></head><body>
<header><h1>Світлове шоу</h1><span id="conn" class="pill">Підключення</span></header>
<div id="stage"><canvas id="car-preview"></canvas></div><div id="runinfo"><span id="runtext">Підключення до авто…</span><div id="bar"><i></i></div></div>
<div class="main"><button id="go" class="primary">Запуск</button><button id="stop" class="stop">СТОП</button></div>
<nav><button data-t="shows" class="on">Шоу</button><button data-t="lights">Світло</button><button data-t="car">Авто</button><button data-t="diagnostics">Діагностика</button></nav>
<section id="shows" class="on"><h2>Ефект</h2><div id="effects" class="grid"></div>
<h2>Вогні шоу</h2><div id="sel" class="note"></div><button id="clear" hidden>Очистити</button>
<h2>Тривалість кроку</h2><div id="step" class="chips"></div><h2>Пауза між кроками</h2><div id="gap" class="chips"></div>
<h2>Повтори</h2><div id="cycles" class="chips"></div><h2>Яскравість світлодіодів фар</h2><div id="pwm" class="chips"></div><div id="plan"></div>
<div class="note">Only in P, standing still, on private ground. Don't look into the headlights. Lights take part in a show only after you tested them and they lit up without noise.</div></section>
<section id="lights"><label class="sw"><input type="checkbox" id="all"> Show unavailable lights too</label><div id="lamps"></div></section>
<section id="car"><button id="scan" class="primary" style="width:100%">Сканувати блоки</button><div id="rec"></div>
<label class="sw"><input type="checkbox" id="comm"> Test option: headlamp modules ignore the car's own light messages during a show (28 02 01, like BimmerLight)</label>
<div class="note">Supported = tested in a car. From BMW data = telegram from the BMW PRG, not yet tested in a car: test each light once while you watch.</div>
<div id="units"></div></section>
<section id="diagnostics"><a id="diag-download">Завантажити звіт</a><textarea id="diaglog" readonly aria-label="Diagnostic report"></textarea></section>
<div id="toast"></div>
<script>${car3d}</script><script>${SCRIPT}</script></body></html>`;
