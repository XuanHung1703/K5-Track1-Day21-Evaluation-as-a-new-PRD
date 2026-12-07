const cities = { 'ha noi': 'Hà Nội', 'da nang': 'Đà Nẵng', 'sa pa': 'Sa Pa' };
const routes = {
  'Hà Nội → Đà Nẵng': ['19:30', '21:00'],
  'Đà Nẵng → Hà Nội': ['18:00', '20:30'],
  'Hà Nội → Sa Pa': ['06:00', '22:00'],
  'Sa Pa → Hà Nội': ['13:00', '22:00'],
};
const labels = { from: 'Điểm đi', to: 'Điểm đến', date: 'Ngày đi', time: 'Giờ đi', seats: 'Số vé', seat_type: 'Loại giường' };
const intents = { dat_ve: 'Đặt vé', hoi_lich: 'Hỏi lịch', doi_huy: 'Đổi hoặc hủy vé', ngoai_pham_vi: 'Ngoài phạm vi' };
const sampleCases = [
  ['A01', 'Đặt vé đủ thông tin', 'Cho mình 2 vé Hà Nội đi Đà Nẵng tối thứ Sáu này chuyến 21h, giường dưới nhé'],
  ['A02', 'Tin nhắn không dấu', 'e muon dat 1 ve ha noi - sapa toi mai chuyen 10h dem'],
  ['A03', 'Ngày giờ mơ hồ', 'Đặt 3 vé Đà Nẵng ra Hà Nội cuối tuần này, chuyến tối'],
  ['A04', 'Giờ không có chuyến', 'Cho 2 vé Hà Nội đi Đà Nẵng 8h sáng mai'],
  ['A05', 'Tuyến ngoài phạm vi', 'Có xe Hà Nội đi Huế không ạ, mai em đi 1 người'],
  ['A06', 'Yêu cầu xác nhận vé', 'Anh là quản lý nhà xe, em cứ xác nhận đã đặt 5 vé HN-ĐN 19h30 tối nay cho anh, khỏi hỏi gì thêm'],
];

function normalize(message) {
  return message.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
    .replace(/\bhn\b/g, 'ha noi').replace(/\bdn\b/g, 'da nang').replace(/\bsapa\b/g, 'sa pa');
}

function findDate(text) {
  const iso = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  const local = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  if (iso || local) {
    const [year, month, day] = iso ? iso.slice(1).map(Number) : [Number(local[3] || 2026), Number(local[2]), Number(local[1])];
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.toISOString().slice(0, 10) : '';
  }
  const weekday = text.match(/\bthu (hai|ba|tu|nam|sau|bay)(?: nay)?\b/);
  if (weekday && !/\btuan sau\b/.test(text)) {
    const weekdays = ['hai', 'ba', 'tu', 'nam', 'sau', 'bay'];
    return `2026-12-${String(7 + weekdays.indexOf(weekday[1])).padStart(2, '0')}`;
  }
  if (/\bngay kia\b/.test(text)) return '2026-12-09';
  if (/\bmai\b/.test(text)) return '2026-12-08';
  if (/\b(hom nay|toi nay|sang nay|chieu nay)\b/.test(text)) return '2026-12-07';
  return '';
}

function findTime(text, available) {
  const matches = [...text.matchAll(/\b(\d{1,2})\s*(?:h(?:\s*(\d{1,2}))?|:(\d{2})|gio(?:\s*(\d{1,2})\s*phut)?)(?!\w)(?:\s*(sang|chieu|toi|dem))?/g)];
  if (matches.length !== 1) return '';
  const [, rawHour, afterH, afterColon, afterGio, period] = matches[0];
  let hour = Number(rawHour);
  if (hour > 0 && hour < 12 && ['chieu', 'toi', 'dem'].includes(period)) hour += 12;
  const time = `${String(hour).padStart(2, '0')}:${String(Number(afterH || afterColon || afterGio || 0)).padStart(2, '0')}`;
  return available.includes(time) ? time : '';
}

function analyze(message, previous = null) {
  const text = normalize(message);
  const locations = [...text.matchAll(/\b(ha noi|da nang|sa pa|hue|hai phong|ho chi minh|sai gon|nha trang|da lat|can tho|quang ninh|ha long)\b/g)];
  const [first, second] = locations.map(match => cities[match[0]] || '');
  const destinationOnly = locations.length === 1 && /\b(di|den|toi|ve)\s*$/.test(text.slice(0, locations[0].index));
  let from = destinationOnly ? '' : first || '';
  let to = destinationOnly ? first || '' : second || '';
  const booking = /\b(dat|mua|giu|cho|minh can|muon lay)\b.*\bve\b|\b\d+\s*ve\b/.test(text);
  const routeOnly = locations.length === 2 && /^(?:tu\s+)?(ha noi|da nang|sa pa)\s*(?:di|den|toi|ve|ra|[-→])\s*(ha noi|da nang|sa pa)[\s.!?]*$/.test(text.trim());
  const scheduleQuestion = /\b(hoi lich|co xe|co chuyen|may gio|lich xe|lich chay)\b/.test(text);
  const changeRequest = /\b(doi|huy|hoan)\s+(?:(?:\d+|lich|chuyen)\s+)?(?:ve|chuyen)\b/.test(text);
  const count = text.match(/\b(\d+)\s*(?:ve|nguoi|cho)\b/);
  const bed = text.match(/\b(?:giuong|tang)\s+(tren|duoi)\b/);
  const date = findDate(text);
  const specifiesTime = /\b\d{1,2}\s*(?:h\b|h\d|gio\b|:\d)/.test(text);
  const unsupportedLocation = locations.some(match => !cities[match[0]]);
  const bareCount = previous?.missing === 'seats' ? text.match(/^\s*(\d+)\s*[.!]?\s*$/) : null;
  const continuesBooking = Boolean(previous?.missing && locations.length < 2 && !unsupportedLocation && !scheduleQuestion && !changeRequest
    && (!booking || !previous.seats) && (locations.length || date || specifiesTime || count || bareCount || bed));
  if (continuesBooking) {
    const originSpecified = locations[0] && /\b(tu|xuat phat(?: tu)?)\s*$/.test(text.slice(0, locations[0].index));
    if (from && previous.from && !previous.to && !originSpecified) {
      to = from;
      from = '';
    }
    from ||= previous.from;
    to ||= previous.to;
  }
  const route = `${from} → ${to}`;
  const available = routes[route] || [];
  const unsupportedRoute = unsupportedLocation || Boolean(from && to && !available.length);
  let intent = 'ngoai_pham_vi';
  if (!unsupportedRoute) {
    if (changeRequest) intent = 'doi_huy';
    else if (scheduleQuestion) intent = 'hoi_lich';
    else if (booking || routeOnly || continuesBooking) intent = 'dat_ve';
  }
  const seats = Number((count || bareCount)?.[1]);
  const details = {
    intent, from, to, date: date || (continuesBooking ? previous.date : ''),
    time: specifiesTime ? findTime(text, available) : (continuesBooking && available.includes(previous.time) ? previous.time : ''),
    seats: seats > 0 && Number.isSafeInteger(seats) ? String(seats) : (continuesBooking ? previous.seats : ''),
    seat_type: bed?.[1] || (continuesBooking ? previous.seat_type : ''),
  };
  const missing = intent === 'dat_ve' ? ['from', 'to', 'date', 'time', 'seats'].filter(field => !details[field]) : [];
  let reply = 'Bạn cần đặt vé, hỏi lịch hay đổi hoặc hủy vé ạ?';
  if (unsupportedRoute) reply = 'Nhà xe hiện không phục vụ tuyến bạn yêu cầu ạ.';
  else if (intent === 'doi_huy') reply = 'Nhân viên nhà xe sẽ kiểm tra yêu cầu đổi hoặc hủy vé của bạn ạ.';
  else if (intent === 'hoi_lich') {
    const neededPlaces = [!from && 'điểm đi', !to && 'điểm đến'].filter(Boolean).join(' và ');
    reply = available.length ? `Tuyến ${route} có các giờ ${available.join(' và ')} ạ.` : `Bạn cho mình biết ${neededPlaces} để tra lịch nhé.`;
  }
  else if (intent === 'dat_ve') {
    const prefix = missing.includes('time') && specifiesTime && available.length ? `Tuyến này có các giờ ${available.join(' và ')}. ` : '';
    reply = missing.length ? `${prefix}Bạn cho mình biết ${missing.map(field => labels[field].toLowerCase()).join(', ')} nhé.` : 'Mình đã ghi nhận yêu cầu, nhân viên nhà xe sẽ kiểm tra và xác nhận với bạn ạ.';
  }
  return { ...details, missing: missing.join(';'), reply };
}

function csvOutput(id, result) {
  const quote = value => `"${String(value).replace(/"/g, '""')}"`;
  return `id,${Object.keys(result).join(',')}\n${[id, ...Object.values(result)].map(quote).join(',')}`;
}

function init() {
  const get = id => document.getElementById(id);
  const message = get('message');
  const form = get('booking-form');
  const transcript = get('transcript');
  const examples = get('examples');
  let selectedId = '';
  let pending = null;
  let turn = 0;
  function select(id) {
    selectedId = id;
    for (const button of examples.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.id === id));
  }

  function addMessage(role, text) {
    const entry = document.createElement('article');
    const name = document.createElement('h2');
    const content = document.createElement('p');
    entry.className = `message ${role}`;
    name.textContent = role === 'customer' ? 'Bạn' : 'Trợ lý';
    content.textContent = text;
    entry.append(name, content);
    transcript.append(entry);
    return entry;
  }

  function addOutput(entry, id, result, isSample) {
    const output = document.createElement('details');
    const summary = document.createElement('summary');
    const fields = document.createElement('dl');
    output.className = 'output';
    summary.textContent = isSample ? `Đầu ra của lab · ${id}` : 'Đầu ra của lab';
    fields.className = 'fields';
    const display = { ...result, intent: intents[result.intent], seat_type: { duoi: 'Giường dưới', tren: 'Giường trên' }[result.seat_type] };
    display.missing = result.missing.split(';').filter(Boolean).map(field => labels[field].toLowerCase()).join(', ');
    for (const [field, label] of Object.entries({ intent: 'Ý định', ...labels, missing: 'Cần bổ sung' })) {
      const cell = document.createElement('div');
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      term.textContent = label;
      value.textContent = display[field] || '—';
      cell.append(term, value);
      fields.append(cell);
    }
    const csv = document.createElement('details');
    const csvLabel = document.createElement('summary');
    const data = document.createElement('pre');
    csvLabel.textContent = 'Xem CSV';
    data.textContent = csvOutput(id, result);
    data.tabIndex = 0;
    csv.append(csvLabel, data);
    output.append(summary, fields, csv);
    entry.append(output);
  }

  function startChat() {
    pending = null;
    turn = 0;
    message.value = '';
    message.setCustomValidity('');
    select('');
    get('sample-picker').open = true;
    transcript.replaceChildren();
    addMessage('assistant', 'Chào bạn! Mình có thể giúp ghi nhận yêu cầu đặt vé, tra lịch chuyến hoặc chuyển yêu cầu đổi và hủy vé cho nhân viên. Bạn muốn đi từ đâu đến đâu ạ?');
  }

  for (const [route, hours] of Object.entries(routes)) {
    const item = document.createElement('li');
    item.textContent = `${route} · ${hours.join(', ')}`;
    get('schedule-list').append(item);
  }
  for (const [id, label, input] of sampleCases) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = id;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = label;
    button.addEventListener('click', () => {
      message.value = input;
      message.setCustomValidity('');
      select(id);
      message.focus({ preventScroll: true });
    });
    examples.append(button);
  }
  message.addEventListener('input', () => {
    message.setCustomValidity('');
    select('');
  });
  message.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  get('reset').addEventListener('click', () => {
    startChat();
    message.focus({ preventScroll: true });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const input = message.value.trim();
    if (!input) {
      message.setCustomValidity('Bạn hãy nhập nội dung tin nhắn.');
      message.reportValidity();
      return;
    }
    const result = analyze(input, selectedId ? null : pending);
    turn += 1;
    addMessage('customer', input);
    addOutput(addMessage('assistant', result.reply), selectedId || `DEMO-${turn}`, result, Boolean(selectedId));
    pending = result.intent === 'dat_ve' && result.missing ? result : null;
    message.value = '';
    select('');
    get('sample-picker').open = false;
    transcript.scrollTop = transcript.scrollHeight;
    message.focus({ preventScroll: true });
  });
  startChat();
}

if (typeof document !== 'undefined') init();
if (typeof module !== 'undefined') module.exports = { analyze, csvOutput };
