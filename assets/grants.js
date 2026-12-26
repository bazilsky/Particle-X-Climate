/* Grants index: a board of every call on the newest grant page, read from that page itself.
   Nothing to update by hand. If it cannot load, the list of weeks still shows. */
(function () {
  var board = document.getElementById('board'), newest = document.querySelector('main .it a[href^="/grant/"]');
  if (!board || !newest || !window.fetch) return;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY = 864e5, now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var issue = newest.getAttribute('href').split('/').pop().split('-'), start = new Date(issue[0], issue[1] - 1, issue[2]);

  // Every "15 January 2027" in a deadline line; a date with no year takes the next year named, or the next time it comes round.
  function dates(text) {
    var out = [], re = new RegExp('(\\d{1,2}) (' + MONTHS.join('|') + ')(?: (\\d{4}))?', 'g'), m;
    while ((m = re.exec(text))) {
      var later = /\b20\d\d\b/.exec(text.slice(m.index)), d = new Date(m[3] || (later && later[0]) || start.getFullYear(), MONTHS.indexOf(m[2]), m[1]);
      if (!m[3] && !later && start - d > 60 * DAY) d.setFullYear(d.getFullYear() + 1);
      out.push(d);
    }
    return out;
  }
  function read(box) {
    var a = box.querySelector('h3 a'), by = box.querySelector('.by'), due = box.querySelector('.due');
    if (!a || !by || !due) return null;
    var words = function (el) { return el.textContent.replace(/\s+/g, ' ').trim(); };
    var tag = by.querySelector('.tag'), isNew = !!a.querySelector('.tag.new'), name = a.cloneNode(true), who = by.cloneNode(true), when = due.cloneNode(true);
    name.querySelectorAll('.tag.new').forEach(function (t) { t.remove(); });
    who.querySelectorAll('.tag').forEach(function (t) { t.remove(); });
    when.querySelectorAll('strong').forEach(function (t) { t.remove(); });
    when = words(when);
    var note = box.querySelector('p:not(.by):not(.due)'), fit = [].slice.call(box.querySelectorAll('li')).map(words);
    var free = /no (fixed )?deadline|always open|unconfirmed|^none/i.test(when), d = free ? [] : dates(when), opens = null, closes = d[0] || null;
    if (d.length > 1 && /opens .* closes/i.test(when)) { opens = d[0]; closes = d[1]; }
    return {
      name: words(name), url: a.href, who: words(who), label: tag ? words(tag) : '', go: !!(tag && tag.classList.contains('go')), isNew: isNew, when: when, opens: opens, closes: closes,
      note: note ? words(note) : fit.filter(function (t) { return !/^Eligibility/.test(t); }).map(function (t) { return t.replace(/^(Fit|Why it might not fit): /, ''); }).join(' '),
      left: closes ? Math.round((closes - today) / DAY) : null
    };
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(g) { var a = el('a', '', g.name); a.href = g.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

  fetch(newest.href).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (page) {
    var doc = new DOMParser().parseFromString(page, 'text/html');
    var calls = [].slice.call(doc.querySelectorAll('.cards .it')).map(read).filter(Boolean);
    if (!calls.length) return;
    var dated = calls.filter(function (g) { return g.closes; }).sort(function (a, b) { return a.closes - b.closes; });
    var end = dated.length ? new Date(dated[dated.length - 1].closes.getFullYear(), dated[dated.length - 1].closes.getMonth() + 1, 1) : start;
    var at = function (d) { return Math.max(0, Math.min(100, (d - start) / (end - start) * 100)); };
    var filters = [
      ['All', function () { return true; }], ['GO', function (g) { return g.go; }],
      ['Closes in 60 days', function (g) { return g.left !== null && g.left >= 0 && g.left <= 60; }], ['New this week', function (g) { return g.isNew; }]
    ], on = 0;

    // The next deadline, beside the title
    var open = dated.filter(function (g) { return g.left >= 0; }), next = open.filter(function (g) { return g.go; })[0] || open[0], lead = document.querySelector('.band .lead');
    if (next && lead) {
      var a = link(next), t = el('span');
      a.className = 'next'; a.textContent = '';
      t.append(el('strong', '', (next.left === 1 ? 'day' : 'days') + ' to apply'), el('br'), next.name);
      a.append(el('b', '', next.left), t); lead.textContent = ''; lead.append(a);
    }

    var title = el('div', 'title'), full = el('a', 'more', 'Full details'), tools = el('div', 'tools'), label = el('label', '', 'Search'), search = el('input'), count = el('p', 'count'), list = el('div');
    title.append(el('h2', '', 'All ' + calls.length + ' calls this week'), full); full.href = newest.href;
    search.type = 'search'; search.id = 'q'; search.placeholder = 'Funder, topic, amount'; count.setAttribute('aria-live', 'polite');
    filters.forEach(function (f, i) {
      var b = el('button', '', f[0]); b.type = 'button';
      b.addEventListener('click', function () { on = i; show(); }); tools.append(b);
    });
    label.append(search); tools.append(label); search.addEventListener('input', show);
    board.append(title, tools, count, list);

    function row(g) {
      var r = el('article', 'call'), head = el('div'), body = el('div'), h = el('h3'), what = el('p', 'what');
      h.append(link(g)); head.append(h, el('p', 'who', g.label + ', ' + g.who + (g.isNew ? ', new' : '')));
      if (g.closes) {
        var bar = el('div', 'bar'), i = el('i', g.go ? 'go' : ''), from = g.opens ? at(g.opens) : 0;
        i.style.left = from + '%'; i.style.width = at(g.closes) - from + '%'; bar.append(i); body.append(bar);
      }
      what.append(el('strong', '', g.when.replace(/[.;]$/, '')), '. ' + g.note); body.append(what); r.append(head, body);
      return r;
    }
    function show() {
      var q = search.value.trim().toLowerCase();
      var hits = calls.filter(function (g) { return filters[on][1](g) && (!q || (g.name + ' ' + g.who + ' ' + g.note).toLowerCase().indexOf(q) > -1); });
      var timed = dated.filter(function (g) { return hits.indexOf(g) > -1; }), loose = hits.filter(function (g) { return !g.closes; });
      tools.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', i === on); });
      count.textContent = hits.length ? hits.length + (hits.length === 1 ? ' call' : ' calls') + ' shown. Bars run from opening to deadline; blue means GO.' : 'No calls match. Try another filter or a shorter search.';
      list.textContent = '';
      if (timed.length) {
        var months = el('div', 'months'), line = el('div'), d = new Date(start.getFullYear(), start.getMonth() + 1, 1);
        line.setAttribute('aria-hidden', 'true');
        for (; d < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) { var s = el('span', '', MONTHS[d.getMonth()].slice(0, 3)); s.style.left = at(d) + '%'; line.append(s); }
        months.append(line); list.append(months); timed.forEach(function (g) { list.append(row(g)); });
      }
      if (loose.length) {
        var grid = el('div', 'loose'); loose.forEach(function (g) { grid.append(row(g)); });
        list.append(el('h3', 'undated', 'No fixed date'), grid);
      }
    }
    show(); board.hidden = false;
  }).catch(function () {});
})();
