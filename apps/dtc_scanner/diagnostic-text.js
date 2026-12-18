'use strict';
// Never apply the instrument/UI word-replacement dictionary to diagnostic prose.
const path = require('path');
const { getLanguage, dict, plural } = require('./kit/i18n');
const ukFaults = Object.freeze({
    "Hot film air mass meter: Intake air temp too high": "Витратомір повітря: зависока температура на впуску",
    "Intake air temperature sensor: Short to B+": "Датчик температури на впуску: замикання на плюс АКБ",
    "BDC: LED GEN2: Headlight temperature too high": "BDC: перегрів фари LED GEN2",
    "Head unit: Bluetooth/Wi-Fi aerial 1: Disconnected line": "Головний пристрій: обрив лінії антени 1 Bluetooth/Wi-Fi",
    "High-voltage battery unit: Insufficient battery condition": "Блок високовольтної батареї: незадовільний стан батареї",
    "EME, DC/DC converter, temperature sensor, signal: Implausible value": "EME: недостовірний сигнал датчика температури перетворювача DC/DC",
    "LIM: Signal line, charging readiness, cable break": "LIM: обрив сигнальної лінії готовності до заряджання",
    "ABS: Voltage too low": "ABS: занизька напруга",
    "EPS control unit: Internal fault (standby current too high)": "Блок EPS: внутрішня помилка (завеликий струм спокою)",
    "Electric A/C compressor: Internal malfunction detected": "Електрокомпресор кондиціонера: внутрішня несправність",
    "EGS, PT-CAN2: fault in communication": "EGS: порушення зв’язку через PT-CAN2",
    "KAFAS: camera calibration missing": "KAFAS: камеру не відкалібровано",
    "Check engine oil level": "Перевірте рівень моторної оливи",
    "Drive system": "Система привода",
    "High-voltage system": "Високовольтна система",
    "Charging not possible": "Заряджання неможливе",
    "Brake system": "Гальмівна система",
    "Steering malfunction": "Несправність кермового керування",
    "Air conditioning restricted": "Роботу кондиціонера обмежено",
    "Transmission": "Трансмісія",
    "Low washer fluid": "Низький рівень рідини омивача",
    "FA-CAN message missing: fuel tank level / range (0x373)": "FA-CAN: немає даних про рівень пального й запас ходу (0x373)",
    "Debug mode active (SSH open)": "Режим налагодження активний (SSH відкрито)",
    "HU-H: Reset": "HU-H: скидання",
    "Message (driver assistance, comfort, safety) missing, receiver ACC/FRSF, transmitter DSC/SAS": "ACC/FRSF: немає повідомлення від DSC/SAS (асистенти, комфорт, безпека)",
    "Message (chassis, acceleration data) missing, receiver ACC/FRSF, transmitter DSC/VIP": "ACC/FRSF: немає даних про прискорення шасі від DSC/VIP",
    "Assist sensors: Unexpected Ethernet communication/link": "Датчики асистентів: неочікуване з’єднання Ethernet",
    "Telematics: Mobile network connection limited": "Телематика: обмежений зв’язок із мобільною мережею"
});
let db = null;
function diagnosticText(value) {
    const source = String(value == null ? '' : value);
    const language = getLanguage();
    const ambiguous = /^(\d+) possible texts \(depends on unit type\)$/.exec(source);
    if (language === 'uk') {
        if (ambiguous) return 'Варіантів опису: ' + ambiguous[1] + ' (залежить від типу блока)';
        return Object.prototype.hasOwnProperty.call(ukFaults, source) ? ukFaults[source] : source;
    }
    if (ambiguous && language === 'zh-CN') return ambiguous[1] + ' 个候选说明（取决于单元型号）';
    if (ambiguous && language !== 'en') {
        const n = Number(ambiguous[1]);
        return n + ' ' + plural(n, 'possible texts (depends on unit type)', 'possible texts (depends on unit type)');
    }
    if ((language === 'zh-CN' || language === 'ru') && !db) db = require('./kit/pack').open(path.join(__dirname, 'diagnostic_i18n'));
    return !db ? source : db.get(language + '.json', source) || dict[source] || source;
}
module.exports = { diagnosticText };
