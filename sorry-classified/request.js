/* The Access to Information desk. Everything runs in the visitor's browser: no question is sent or kept.
   In the records below, [square brackets] mark what gets blacked out. The third appeal releases it all. */
{
  const RECORDS = [
    [/\b(where|headquarters|building|location|address|office)\b/, 'The location of the building is [carved in the lobby, two storeys high. Tours start at the front desk, and] the map is free.'],
    [/\b(spy|spies|mole|david|promot\w*|fired?|traitor)\b/, 'There is no [way to dismiss him for less than $8.6 million. There was, however, a] vacancy.'],
    [/\b(chairs?|jack)\b/, '[Mr. MacKenzie has asked for] a chair [fourteen times. He has been told he may ask again, and he will].'],
    [/\bcakes?\b/, '[There was cake on Friday, for a retirement. By the time the memo went out,] there was no cake[. The memo is still going out].'],
    [/\b(muffins?|food|lunch|eat|snacks?|sandwich\w*|coffee|donuts?|doughnuts?)\b/, '[General Counsel has been unwrapping] the muffin [since 9:40 this morning. We expect him to finish by the end of the fiscal year].'],
    [/\b(episodes?|season|show|release|watch|youtube)\b/, '[The episodes will be released when] they are ready[. We know that isn’t a date. We asked for a date and were given a form].'],
    [/\b(aliens?|ufos?|space|area 51)\b/, '[They came here once, in 1998. They were asked to fill in a declaration at the border and] left.'],
    [/\b(love|marry|married|single|crush|boyfriend|girlfriend|dating)\b/, '[We are told this is a matter for Human Resources. They were very kind about it and] gave us a pamphlet.'],
    [/\b(canal|ice|skat\w*|winter|weather|cold|snow)\b/, 'Conditions are acceptable[. A man is lying in a snowbank, but he says he is fine].'],
    [/\b(cats?|dogs?|pets?|stickers?)\b/, '[There is a cat sticker on a colleague’s face.] Nobody has told him[, and it has now been too long to bring it up].'],
    [/\b(halifax|lobster|fire)\b/, '[There was a lobster roll and a fire. The agency is] very sorry about the lobster roll.'],
    [/\b(cost|money|much|pay|paid|tax\w*|budget|price|salary)\b/, 'The total cost was [$1.8 billion, not including] the chairs[. The chairs are still under review].'],
    [/\b(cia|mi6|russia\w*|chin\w*|america\w*|brit\w*|enem\w*|foreign)\b/, '[We asked them directly. They told us everything, including] the price[. It turns out they only had to get one quote].'],
    [/\b(secrets?|passwords?|classified|wi-?fi|hiding)\b/, '[The best-kept secret in the building is] the Wi-Fi password[. It is on a sticky note beside the kettle].'],
    [/^\s*why\b/, 'Because [the form had a box for it, and nobody wanted to leave the box empty].'],
    [/^\s*how\b/, '[Slowly, and] with three signatures[, one of them from somebody who has since moved to Fisheries].'],
  ];
  const GENERAL = [
    '[Several people in the building know the answer. They were asked to put it in] a spreadsheet[, which has been locked by somebody on parental leave].',
    '[A working group was struck in March to look into this. It met once,] for cake[, and has not reported].',
    'Yes[, said the first official. The second official said no. Both have been promoted].',
    '[This was first asked in 2011. The file turned up] behind the fridge [on the third floor. It was empty, apart from a takeout menu].',
    '[We have no idea. Nobody here has any idea. Please don’t tell] the Minister[, who thinks we know].',
    '[The only officer who knew the answer retired on Friday. We gave him] a card[. Nobody thought to ask him anything].',
    '[Legal has advised us not to say] sorry[, because it could be read as an admission. We did think it, though].',
    '[The answer was read aloud at a meeting. According to the minutes, everybody nodded, and then] the fire alarm went off[. It was a drill. We never went back to it].',
  ];
  const STAFF = [
    ['trevor', 'Trevor McDougall', 'Procurement', 'We asked three offices to answer this. The lowest bid was silence.'],
    ['jennifer', 'Jennifer Patel', 'Human Resources', 'Thank you for sharing this with us. There are no bad questions, only sensitive ones.'],
    ['francois', 'François Bouchard', 'General Counsel', 'We could probably tell you. But what if we couldn’t?'],
    ['margaret', 'Margaret Beaumont', 'Director General', 'Before replying, we considered how this would look.'],
    ['rebecca', 'Rebecca Chen', 'Intelligence', 'I answered this six months ago. It is still in review.'],
    ['jack', 'Jack MacKenzie', 'Field Operations', 'You could have just asked me. Nobody ever just asks me.'],
    ['luc', 'Luc Gagnon', 'Field Operations', 'I went to get the file. The cabinet fell on me. I have most of the file.'],
    ['david', 'David Zhang', 'Systems', 'I fixed the printer so that this could reach you. I also kept a copy.'],
  ];
  const HELP = /\b(suicid\w*|kill(ing)? myself|end my life|want to die|self[- ]?harm\w*|hurt(ing)? myself)\b/;

  const $ = id => document.getElementById(id);
  const form = $('ask'), box = $('question'), note = $('asknote'), out = $('answer'), letter = $('letter'), sent = $('sent');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  let file = null, lastRecord = '', lastStaff = '';

  // "[hidden] shown" -> [{t, x}]
  const runs = s => s.split(/(\[[^\]]*\])/).filter(Boolean).map(p => p[0] === '[' ? { t: p.slice(1, -1), x: true } : { t: p, x: false });
  const words = s => (s.match(/[\p{L}\p{N}’'$.,:-]*[\p{L}\p{N}][\p{L}\p{N}’'$.,:-]*/gu) || []).length;

  // Black out one or two of the visitor's own words.
  const question = q => {
    const long = [...new Set(q.match(/[\p{L}\p{N}’']{4,}/gu) || [])].sort((a, b) => b.length - a.length).slice(0, q.length > 45 ? 2 : 1);
    if (!long.length) return [{ t: q, x: false }];
    const parts = q.split(new RegExp('(?<![\\p{L}\\p{N}])(' + long.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu'));
    return parts.filter(Boolean).map(t => ({ t, x: long.includes(t) }));
  };

  const compose = () => {
    const q = file.q, low = q.toLowerCase(), full = file.appeals >= 3;
    if (!file.record) {
      const hit = RECORDS.filter(([re]) => re.test(low)).map(r => r[1]);
      const pool = hit.length ? hit.slice(0, 1) : GENERAL.filter(r => r !== lastRecord);
      file.record = lastRecord = pick(pool);
    }
    const who = pick(STAFF.filter(s => s[1] !== lastStaff)); lastStaff = who[1];
    const rec = runs(file.record), shown = words(rec.filter(r => !r.x).map(r => r.t).join(' '));
    const cost = '$' + between(4100, 38900).toLocaleString('en-CA') + '.' + String(between(0, 99)).padStart(2, '0');
    const count = shown + (shown === 1 ? ' word' : ' words');
    return {
      full, who,
      no: file.no + (file.appeals ? '-' + file.appeals : ''),
      date: new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }),
      ask: full ? [{ t: q, x: false }] : question(q),
      find: full ? 'You have now appealed three times. Nobody has ever done that. The record is released in full.'
        : file.appeals ? 'Your appeal has been heard. The decision is upheld, and the original decision has been thanked for its service.'
        : 'We searched ' + between(3, 940) + ' pages and are pleased to release ' + count + '.',
      rec: rec.map(r => ({ t: r.t, x: r.x && !full, y: r.x && full })),
      cost: 'Cost of this reply to the taxpayer: ' + cost + '.',
    };
  };

  const span = r => {
    const e = document.createElement(r.y ? 'mark' : 'span');
    e.textContent = r.t;
    if (r.x) { e.className = 'x'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'redacted'); }
    return e;
  };
  const put = (id, list) => $(id).replaceChildren(...list.map(span));

  let now = null;
  const show = () => {
    now = compose();
    $('l-no').textContent = now.no; $('l-date').textContent = now.date;
    put('l-ask', now.ask); put('l-rec', now.rec);
    $('l-find').textContent = now.find; $('l-cost').textContent = now.cost;
    $('l-say').textContent = '“' + now.who[3] + '”';
    $('l-who').textContent = now.who[1] + ', ' + now.who[2];
    $('l-pic').src = $('l-pic').dataset.base + now.who[0] + '.webp';
    $('l-stamp').textContent = now.full ? 'Released in full' : 'Released in part';
    $('appeal').hidden = now.full;
    $('appeal').textContent = file.appeals === 0 ? 'Appeal this decision' : file.appeals === 1 ? 'Appeal again' : 'Appeal one more time';
    sent.textContent = '';
    out.hidden = false;
    letter.focus({ preventScroll: true });
    letter.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = box.value.trim().replace(/\s+/g, ' ');
    if (!q) { note.textContent = 'Please ask something. We can’t withhold an answer to nothing.'; box.focus(); return; }
    if (HELP.test(q.toLowerCase())) {
      out.hidden = true;
      note.textContent = 'This page is only a joke, but you matter. If you might hurt yourself or need to talk, call or text 9-8-8 in Canada or the United States, any time. Elsewhere, please call your local emergency number.';
      return;
    }
    note.textContent = '';
    file = { q, appeals: 0, record: '', no: 'A-' + new Date().getFullYear() + '-' + String(between(1000, 99999)).padStart(5, '0') };
    show();
  });
  $('appeal').addEventListener('click', () => { file.appeals++; show(); });
  $('again').addEventListener('click', () => { out.hidden = true; box.value = ''; box.focus(); });
  for (const b of document.querySelectorAll('[data-ask]')) b.addEventListener('click', () => { box.value = b.textContent; form.requestSubmit(); });

  /* The same letter, drawn as a picture. */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const draw = async () => {
    const T = "'Courier Prime', 'Courier New', monospace", B = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";
    await Promise.all(['700 30px ' + T, '400 30px ' + T, '400 30px ' + B, '600 30px ' + B].map(f => document.fonts.load(f).catch(() => 0)));
    const pic = await load($('l-pic').src);
    const W = 1080, M = 76, c = document.createElement('canvas'), g = c.getContext('2d');
    // Returns the y after the text; draws only when "on".
    const text = (list, x, y, w, font, lh, on, color = '#101114') => {
      g.font = font; g.textBaseline = 'alphabetic';
      const size = parseInt(font.match(/(\d+)px/)[1], 10);
      const fit = t => { const o = []; let s = ''; for (const ch of t) { if (s && g.measureText(s + ch).width > w) { o.push(s); s = ''; } s += ch; } o.push(s); return o; };
      const bits = list.flatMap(r => r.t.split(/(\s+)/).filter(Boolean).flatMap(fit).map(t => ({ t, x: r.x, y: r.y })));
      const lines = [[]]; let used = 0;
      const chunks = []; // keep a word and its punctuation together
      for (const b of bits) { const p = chunks[chunks.length - 1]; if (p && !/^\s/.test(b.t) && p.concat(b).reduce((n, k) => n + g.measureText(k.t).width, 0) <= w && !/^\s/.test(p[0].t)) p.push(b); else chunks.push([b]); }
      for (const ch of chunks) {
        const cw = ch.reduce((n, b) => n + g.measureText(b.t).width, 0);
        if (used + cw > w && used && !/^\s/.test(ch[0].t)) { lines.push([]); used = 0; }
        if (!used && /^\s/.test(ch[0].t)) continue;
        lines[lines.length - 1].push(...ch); used += cw;
      }
      for (const line of lines) {
        while (line.length && /^\s/.test(line[line.length - 1].t)) line.pop();
        let cx = x;
        for (const b of line) {
          const bw = g.measureText(b.t).width;
          if (on) {
            if (b.x || b.y) { g.fillStyle = b.x ? '#101114' : '#F2D774'; g.fillRect(cx - 1, y - size * .84, bw + 2, size * 1.12); }
            if (!b.x) { g.fillStyle = color; g.fillText(b.t, cx, y); }
          }
          cx += bw;
        }
        y += lh;
      }
      return y;
    };
    const plain = t => [{ t }];
    const page = on => {
      let y = 92;
      y = text(plain('Canadian Intelligence and Strategic Operations Agency'), M, y, W - 2 * M, '700 34px ' + T, 42, on);
      y = text(plain('Access to Information desk'), M, y + 2, W - 2 * M, '400 28px ' + B, 36, on, '#4B473D');
      if (on) { g.fillStyle = '#101114'; g.fillRect(M, y - 12, W - 2 * M, 4); }
      y += 44;
      y = text(plain('File: ' + now.no), M, y, 560, '400 28px ' + T, 38, on);
      y = text(plain('Date: ' + now.date), M, y, 560, '400 28px ' + T, 38, on);
      if (on) {
        g.save(); g.translate(W - M - 170, y - 50); g.rotate(-.07); g.strokeStyle = g.fillStyle = '#B3261E'; g.lineWidth = 5;
        g.font = '700 30px ' + T; const t = now.full ? 'RELEASED IN FULL' : 'RELEASED IN PART', w = g.measureText(t).width + 40;
        g.strokeRect(-w / 2, -34, w, 60); g.textAlign = 'center'; g.fillText(t, 0, 6); g.restore();
      }
      y = text(plain('You asked:'), M, y + 34, W - 2 * M, '600 28px ' + B, 46, on);
      y = text(now.ask, M, y, W - 2 * M, '700 38px ' + T, 50, on);
      y = text(plain(now.find), M, y + 22, W - 2 * M, '400 30px ' + B, 41, on);
      y = text(now.rec, M, y + 34, W - 2 * M, '400 38px ' + T, 56, on);
      y = text(plain(now.cost), M, y + 14, W - 2 * M, '400 28px ' + B, 40, on, '#4B473D');
      const top = y + 26, ph = 400, pw = pic.width * ph / pic.height;
      let q = text(plain('“' + now.who[3] + '”'), M, top + 90, W - 2 * M - 270, '700 32px ' + T, 44, on);
      q = text(plain(now.who[1] + ', ' + now.who[2]), M, q + 6, W - 2 * M - 270, '400 28px ' + B, 38, on);
      const foot = Math.max(top + ph - 60, q + 30);
      if (on) {
        g.save(); g.beginPath(); g.rect(0, 0, W, foot); g.clip(); g.drawImage(pic, W - M - 120 - pw / 2, foot - ph + 60, pw, ph); g.restore();
        g.fillStyle = '#101114'; g.fillRect(0, foot, W, 150);
        text(plain('SORRY, CLASSIFIED'), M, foot + 64, W, '700 42px ' + T, 40, true, '#EDE4CF');
        text(plain('An animated comedy. This agency and this letter are fictional.'), M, foot + 108, W, '400 25px ' + B, 32, true, '#D8D0BC');
        g.textAlign = 'right'; g.font = '600 25px ' + B; g.fillStyle = '#EDE4CF'; g.fillText('collinvaness.com/sorry-classified', W - M, foot + 62); g.textAlign = 'left';
      }
      return foot + 150;
    };
    c.width = W; c.height = Math.ceil(page(false));
    g.fillStyle = '#FAF6EA'; g.fillRect(0, 0, W, c.height);
    page(true);
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/png'));
  };
  const save = blob => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sorry-classified-' + now.no + '.png';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  const run = fn => async () => {
    try { await fn(await draw()); } catch (err) { if (err && err.name !== 'AbortError') sent.textContent = 'The picture couldn’t be made. A screenshot will do, and we won’t tell anyone.'; }
  };
  $('save').addEventListener('click', run(b => { save(b); sent.textContent = 'Saved. It is now a public record.'; }));
  const probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [probe] })) {
    $('share').hidden = false;
    $('share').addEventListener('click', run(b => navigator.share({ files: [new File([b], 'sorry-classified-' + now.no + '.png', { type: 'image/png' })], text: 'I asked Canada’s most accountable spies a question. https://collinvaness.com/sorry-classified/request.html' })));
  }
}
