// @ts-nocheck
/* Scoring engine. Started as a copy of founder-content-score.html; since changed: light posts, "we", attachments, and a rewrite that never invents words. */
  /* ---------- pattern libraries ---------- */
  var VERSION_RE = /\bv\d+(?:\.\d+)*\b|\b\d+\.\d+\.\d+\b|\bversion\s+\d+(?:\.\d+)*/gi;
  var URL_RE = /\bhttps?:\/\/\S+|\bwww\.\S+|\b[a-z0-9-]+\.(?:com|io|xyz|ai|co|app|dev|org|net|example)\/\S*/gi;
  var HASHTAG_RE = /(^|\s)#[A-Za-z0-9_]+/g;
  var MENTION_RE = /(^|\s)@[A-Za-z0-9_]+/g;
  var EMOJI_RE = /\p{Extended_Pictographic}/gu;

  var CHANGELOG = [
    ['version number', /\bv\d+(?:\.\d+)*\b|\b\d+\.\d+\.\d+\b|\bversion\s+\d/i],
    ['"shipped"', /\b(?:we|just|we've|we just)?\s*shipped\b(?!\s+(?:more|less|faster|slower|nothing|anything|late|early|too|so|as|on time)\b)|\bshipping\s+(?:today|now|soon)\b/i],
    ['"now live"', /\b(?:now|is|are|going)\s+live\b/i],
    ['"excited to announce"', /\b(?:excited|thrilled|proud|happy|delighted|pleased|stoked)\s+to\s+(?:announce|share|introduce|reveal|launch|unveil|welcome)\b/i],
    ['"announcing"', /\b(?:announcing|introducing|big news|huge news)\b/i],
    ['"new feature"', /\bnew\s+(?:feature|features|release|update|integration|integrations|dashboard)\b/i],
    ['"release notes"', /\b(?:release notes|changelog|patch notes|bug ?fix(?:es)?|hotfix)\b/i],
    ['"now supports"', /\bnow\s+(?:supports?|available|works with|integrates)\b|\badded support\b/i],
    ['"rolling out"', /\b(?:rolling out|rolled out|roll-?out|launching|just launched|we launched|is out|are out)\b/i],
    ['"partnership"', /\b(?:partnership|partnered|partnering|collaboration with|integration with)\b/i],
    ['"update"', /^\s*(?:update|product update|weekly update|reminder)\b\s*[:!\-]/i],
    ['"is here"', /\b(?:is|are)\s+(?:finally\s+|officially\s+)?here\b/i],
    ['"we\'re hiring"', /\b(?:we're|we are)\s+hiring\b|\bregister now\b|\bapply here\b|\bsign up (?:now|here|today)\b/i]
  ];

  var BELIEF = [
    ['"I think"', /\bI\s+(?:think|believe|bet|suspect|disagree|refuse)\b|\bI'm\s+(?:convinced|betting)\b|\bI(?:'d| would)\s+rather\b/i],
    ['"my take"', /\b(?:my (?:take|bet|view|belief|opinion)|hot take|unpopular opinion|controversial)\b/i],
    ['"most people"', /\bmost\s+(?:people|founders|teams|companies|startups|builders|investors|users|devs|developers|projects|of (?:us|you|them))\b/i],
    ['"nobody / everyone"', /\b(?:nobody|no one|everyone|everybody)\b/i],
    ['"the problem with"', /\bthe\s+(?:real\s+)?(?:problem|trouble|issue|truth|mistake|lie|myth|reason)\b/i],
    ['"is wrong / broken"', /\b(?:is|are|was|were|it's|that's)\s+(?:wrong|broken|overrated|underrated|dead|a lie|a myth|a mistake|backwards|lazy|a trap)\b/i],
    ['"should / stop"', /\b(?:should|shouldn't|should not|stop\s+\w+ing|quit\s+\w+ing)\b/i],
    ['"never / always"', /\b(?:never|always)\b/i],
    ['"I was wrong"', /\bI\s+(?:was|got it)\s+wrong\b|\bchanged my mind\b|\bI used to (?:think|believe)\b/i],
    ['"not X, it\'s Y"', /\b(?:isn't|is not|aren't|wasn't|not)\b[^.?!\n]{2,60}[.,;:—-]\s*(?:it's|it is|they're|it was|but)\b/i]
  ];

  var BUZZ = ['revolutionary', 'revolutionize', 'revolutionise', 'seamless', 'seamlessly', 'game-changing', 'game-changer', 'leverage', 'leveraging', 'cutting-edge', 'next-level', 'next-gen', 'next generation', 'synergy', 'synergies', 'disrupt', 'disruptive', 'innovative', 'innovation', 'world-class', 'best-in-class', 'state-of-the-art', 'unlock', 'unlocking', 'empower', 'empowering', 'supercharge', 'robust', 'paradigm', 'holistic', 'ecosystem', 'frictionless', 'unparalleled', 'transformative', 'groundbreaking', 'end-to-end', 'mission-critical', 'future of'];

  var STORY_RE = /\b(?:last (?:week|month|year|night|quarter)|yesterday|this morning|(?:two|three|four|five|six|\d+)\s+(?:days?|weeks?|months?|years?)\s+ago|years? ago|when I|when we|I remember|I learned|I was|I had|I almost|we almost|the day|the night|told me|asked me|said to me|I quit|I got|I lost|I spent|I watched|I sat|back in \d{4}|in \d{4}|once)\b/i;
  var FIRST_RE = /(?:^|[^A-Za-z'])(?:I|I'm|I've|I'd|I'll|me|my|mine|myself)(?![A-Za-z])/;
  var WE_RE = /\b(?:we|our|us|we're|we've)\b/i;
  var ASK_RE = /\?|\b(?:what do you|what would you|what's your|how do you|how are you|am I wrong|tell me|tell us|let me know|let us know|give it something|show me|reply with|curious (?:how|what|if|whether)|change my mind|who else|anyone else|thoughts)\b/i;
  var WEAK_OPEN_RE = /^(?:(?:we're|we are|i'm|i am|so|super|very)\s+)*(?:excited|thrilled|proud|happy|delighted|pleased|stoked|announcing|introducing|update|reminder|big news|huge news|gm|new feature|big week|check out|psa|icymi|we're hiring|we are hiring)\b/i;
  /* a light touch: jokes, self-mockery, a punchline on the last line. Rules can only spot the common signs. */
  var LAUGH_RE = /\b(?:lol|lmao|lmfao|haha+|hehe+|jk|just kidding|no notes|iykyk)\b/i;
  var SELF_RE = /\b(?:forgive (?:us|me)|(?:we are|we're|i am|i'm) so back|really cooked|we cooked|my bad|roast (?:me|us)|guilty as charged|don't @ me|oops)\b/i;
  var PUNCH_RE = /\b(?:can|could|will|would|might|does|did)\s+even\b|^(?:oh,?\s+and|also,|p\.?s\.?\b|plus,|and yes,)/i;
  var WINK_RE = /[\u{1F602}\u{1F923}\u{1F605}\u{1F643}\u{1F609}\u{1F60F}\u{1FAE1}\u{1F480}\u{1F62D}\u{1FAE0}]/u;
  /* product names that carry a number are not evidence: GPT-6.2, 6.3 Astra */
  var MODEL_RE = /\b[A-Za-z]+-\d+(?:\.\d+)*\b|\b\d+\.\d+(?=\s+[A-Z][a-z])/g;
  var CONTRAST_RE = /\b(?:but|isn't|aren't|wasn't|not|wrong|stopped|stop|never|nobody|no one|most|everyone|worst|mistake|lie|myth|cancelled|canceled|fired|lost|failed|quit|almost|killed|hate|refuse)\b/i;

  /* ---------- helpers ---------- */
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function count(text, re) { var m = text.match(re); return m ? m.length : 0; }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / (a.length || 1); }
  function hits(text, lib) {
    var out = [];
    lib.forEach(function (p) { if (p[1].test(text)) out.push(p[0]); });
    return out;
  }
  function buzzIn(text) {
    var t = text.toLowerCase(), out = [];
    BUZZ.forEach(function (w) {
      var re = new RegExp('(^|[^a-z])' + w.replace(/[-\s]/g, '[-\\s]') + '(?![a-z])');
      if (re.test(t)) out.push(w);
    });
    return out;
  }
  function sentences(text) {
    var out = [];
    text.split(/\n+/).forEach(function (line) {
      line.replace(/([.!?]["”')]?)\s+/g, '$1\u0001').split('\u0001').forEach(function (s) {
        s = s.trim();
        if (s) out.push(s);
      });
    });
    return out;
  }
  function firstLine(text) {
    var s = sentences(text);
    return s.length ? s[0] : text;
  }

  /* where the costly words sit, so the page can put them in focus */
  function findMarks(text) {
    var r = [];
    function all(re) {
      var g = new RegExp(re.source, re.flags.replace('g', '') + 'g'), m;
      while ((m = g.exec(text))) {
        if (!m[0]) { g.lastIndex++; continue; }
        var s = m.index, e = s + m[0].length;
        while (s < e && /\s/.test(text.charAt(s))) s++;
        while (e > s && /\s/.test(text.charAt(e - 1))) e--;
        if (e > s) r.push([s, e]);
      }
    }
    CHANGELOG.forEach(function (p) { all(p[1]); });
    all(WEAK_OPEN_RE);
    BUZZ.forEach(function (w) { all(new RegExp('\\b' + w.replace(/[-\s]/g, '[-\\s]') + '\\b', 'i')); });
    all(URL_RE); all(/#[A-Za-z0-9_]+/); all(/\p{Extended_Pictographic}+/u);
    r.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var outR = [];
    r.forEach(function (m) {
      var last = outR[outR.length - 1];
      if (last && (m[0] <= last[1] || /^\s*$/.test(text.slice(last[1], m[0])) && text.slice(last[1], m[0]).indexOf('\n') < 0)) last[1] = Math.max(last[1], m[1]);
      else outR.push([m[0], m[1]]);
    });
    return outR;
  }

  /* ---------- parsing ---------- */
  function parsePosts(raw) {
    var text = (raw || '').replace(/\r\n?/g, '\n').trim();
    var res = { posts: [], note: '', error: null };
    var empty = { title: 'The box is empty', body: 'Paste 3 or more of your posts above. For X posts, the links work too, one per line. Or press "See an example" to see how it works first.' };
    if (!text) { res.error = empty; return res; }
    var dashed = /^\s*-{3,}\s*$/m.test(text);
    var parts = dashed ? text.split(/^\s*-{3,}\s*$/m) : text.split(/\n\s*\n+/);
    parts = parts.map(function (p) { return p.trim(); }).filter(function (p) { return p.replace(/[\s\-_*.]/g, '').length > 0; });
    if (!parts.length) { res.error = empty; return res; }

    if (!dashed && parts.length === 1) {
      var lines = parts[0].split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      if (lines.length >= 3) {
        parts = lines;
        res.note = 'There were no blank lines, so each line was treated as one post.';
      }
    }
    // a post needs at least four words to be judged; anything shorter is set aside
    var nWords = function (t) { return (t.replace(URL_RE, ' ').match(/[A-Za-z0-9'’]+/g) || []).length; };
    var thin = parts.filter(function (t) { return nWords(t) < 4; }).length;
    parts = parts.filter(function (t) { return nWords(t) >= 4; });
    if (!parts.length) { res.error = { title: 'That is too short to score', body: 'Each post needs at least four words. Paste real posts, or their links, and try again. Or press "See an example" first.' }; return res; }
    if (parts.length > 10) {
      res.note = 'You pasted ' + parts.length + ' posts. The first 10 were scored.';
      parts = parts.slice(0, 10);
    } else if (parts.length < 3) {
      res.note = 'Scored on ' + parts.length + (parts.length === 1 ? ' post' : ' posts') + '. Three or more gives a fairer read.';
    }
    if (thin) res.note = (res.note ? res.note + ' ' : '') + thin + (thin === 1 ? ' entry was' : ' entries were') + ' under four words and left out.';
    res.posts = parts;
    return res;
  }

  /* ---------- post links ---------- */
  var LINK_RE = /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status(?:es)?\/(\d+)(?:[\/?#]\S*)?$/i;

  /* Threads, LinkedIn and Facebook do not hand out post text without a login, so their links are set aside and the visitor is told to paste the words. */
  var OTHER_RE = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:threads\.net|threads\.com|linkedin\.com|lnkd\.in|facebook\.com|fb\.com|fb\.watch)\/\S*$/i;
  var OTHER_ERR = { title: 'Links only work for X posts', body: 'Threads, LinkedIn and Facebook do not share the words of a post from a link. Copy the words of each post and paste them here instead. It scores the same.' };

  /* A line that is only a link, from anywhere else, is not a post we can read. It is left out and the visitor is told which platform it was. */
  var URL_ONLY_RE = /^(?:https?:\/\/|www\.)\S+$/i;
  var X_HOST_RE = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com(?:[\/?#]|$)/i;
  var SITES = [['Instagram', /instagram\.com$|instagr\.am$/], ['TikTok', /tiktok\.com$/], ['YouTube', /youtube\.com$|youtu\.be$/], ['Reddit', /reddit\.com$|redd\.it$/], ['Bluesky', /bsky\.app$/], ['Mastodon', /mastodon\./], ['Substack', /substack\.com$/], ['Medium', /medium\.com$/], ['Telegram', /^t\.me$|telegram\./], ['WhatsApp', /whatsapp\.com$|^wa\.me$/], ['Discord', /discord\./], ['Pinterest', /pinterest\./], ['Snapchat', /snapchat\.com$/], ['Tumblr', /tumblr\.com$/], ['Farcaster', /warpcast\.com$|farcaster\./]];
  function siteName(u) {
    var h = u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[\/?#]/)[0].toLowerCase();
    for (var i = 0; i < SITES.length; i++) if (SITES[i][1].test(h)) return SITES[i][0];
    return h;
  }
  function listNames(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function splitInput(raw) {
    var segs = [], buf = [], nLinks = 0, nOther = 0, kept = [], blocked = [], nBlocked = 0, nBadX = 0;
    function flush() { if (buf.join('').trim()) segs.push({ text: buf.join('\n') }); buf = []; }
    (raw || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (line) {
      var toks = line.trim().split(/\s+/).filter(Boolean);
      if (toks.length && toks.every(function (t) { return OTHER_RE.test(t); })) { nOther += toks.length; return; }
      if (toks.length && toks.every(function (t) { return URL_ONLY_RE.test(t) && !LINK_RE.test(t); })) {
        toks.forEach(function (t) {
          if (X_HOST_RE.test(t)) { nBadX++; return; }
          nBlocked++; var nm = siteName(t); if (blocked.indexOf(nm) < 0) blocked.push(nm);
        });
        return;
      }
      kept.push(line);
      if (toks.length && toks.every(function (t) { return LINK_RE.test(t); })) {
        flush();
        toks.forEach(function (t) { var m = LINK_RE.exec(t); segs.push({ url: 'https://x.com/' + m[1] + '/status/' + m[2] }); nLinks++; });
      } else buf.push(line);
    });
    flush();
    var notices = [], notes = [];
    if (nBlocked) {
      notices.push({ kind: 'blocked', title: listNames(blocked) + (blocked.length === 1 ? ' is' : ' are') + ' not supported', body: 'Feed Autopsy only reads posts from X, LinkedIn, Threads and Facebook. ' + (nBlocked === 1 ? 'That link was' : 'Those links were') + ' left out.' });
      notes.push(nBlocked + (nBlocked === 1 ? ' link was' : ' links were') + ' from a platform that is not supported (' + listNames(blocked) + ') and left out.');
    }
    if (nOther) {
      notices.push({ kind: 'paste', title: OTHER_ERR.title, body: OTHER_ERR.body });
      notes.push(nOther + (nOther === 1 ? ' link was' : ' links were') + ' from Threads, LinkedIn or Facebook and left out. Paste the words of those posts instead.');
    }
    if (nBadX) {
      notices.push({ kind: 'paste', title: nBadX === 1 ? 'That X link is not a post' : 'Those X links are not posts', body: 'Open the post itself and copy its link. It looks like x.com/name/status/123.' });
      notes.push(nBadX + (nBadX === 1 ? ' X link was' : ' X links were') + ' not a link to a post and left out.');
    }
    return { segs: segs, nLinks: nLinks, nOther: nOther, clean: kept.join('\n'), notices: notices, otherNote: notes.join(' ') };
  }

  function embedToText(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var p = doc.querySelector('blockquote p');
    if (!p) throw new Error('no text');
    Array.prototype.forEach.call(p.querySelectorAll('br'), function (br) { br.parentNode.replaceChild(doc.createTextNode('\n'), br); });
    Array.prototype.forEach.call(p.querySelectorAll('a'), function (a) { if (/^pic\.(?:twitter|x)\.com\//i.test(a.textContent)) a.parentNode.removeChild(a); });
    // X shows an attached video, image or quoted post as a bare t.co link at the very end. That is not a link the writer typed.
    var t = p.textContent.trim().replace(/(?:\s*https?:\/\/t\.co\/\w+)+\s*$/i, '').trim();
    if (!t) throw new Error('no text');
    return t;
  }

  var jsonpN = 0;
  function jsonp(src) {
    return new Promise(function (ok, fail) {
      var name = '__fcs' + (++jsonpN), tag = document.createElement('script');
      var timer = setTimeout(function () { done(); fail(new Error('timeout')); }, 9000);
      function done() { clearTimeout(timer); try { delete window[name]; } catch (e) { window[name] = undefined; } if (tag.parentNode) tag.parentNode.removeChild(tag); }
      window[name] = function (data) { done(); ok(data); };
      tag.onerror = function () { done(); fail(new Error('blocked')); };
      tag.src = src + '&callback=' + name;
      document.head.appendChild(tag);
    });
  }

  function fetchPost(url) {
    var src = 'https://publish.x.com/oembed?omit_script=1&dnt=1&url=' + encodeURIComponent(url);
    var viaFetch = typeof fetch === 'function'
      ? fetch(src).then(function (r) { if (!r.ok) { var e = new Error('missing'); e.missing = true; throw e; } return r.json(); })
      : Promise.reject(new Error('no fetch'));
    return viaFetch.catch(function (e) { if (e && e.missing) throw e; return jsonp(src); })
      .then(function (d) { return embedToText(d.html || ''); });
  }

  function resolveLinks(split) {
    var links = split.segs.filter(function (s) { return s.url; }).slice(0, 10);
    return Promise.all(links.map(function (s) {
      return fetchPost(s.url).then(function (t) { s.got = t; }, function () { s.got = null; });
    })).then(function () {
      var parts = [], bad = 0;
      split.segs.forEach(function (s) {
        if (s.url) { if (s.got) parts.push(s.got); else if (s.got === null) bad++; return; }
        s.text.split(/\n\s*\n+|^\s*-{3,}\s*$/m).forEach(function (t) { if (t.trim()) parts.push(t.trim()); });
      });
      if (!parts.length) {
        return { error: { title: bad === 1 ? 'That link could not be read' : 'Those links could not be read', body: 'X would not hand over the text. The posts may be private or deleted, or X may be blocking lookups right now. Copy the words of each post and paste them here instead; it works the same.' } };
      }
      return { text: parts.join('\n---\n') + '\n---\n', note: bad ? bad + (bad === 1 ? ' link' : ' links') + ' could not be read (private or deleted?) and ' + (bad === 1 ? 'was' : 'were') + ' skipped.' : '' };
    });
  }

  /* ---------- rubric ---------- */
  var DIMS = [
    { id: 'changelog', name: 'Changelog-speak', weight: 20,
      problem: 'Your feed is a changelog',
      why: 'Most of these posts report what was shipped, launched or updated. Announcements tell people what your product does today; they tell nobody what you believe, and belief is what people follow a founder for.' },
    { id: 'beliefs', name: 'Beliefs and opinions', weight: 20,
      problem: 'Nobody can tell what you believe',
      why: 'Very few posts take a side. A reader could finish all of them and still not know what you think is wrong with your industry, or what you would refuse to build.' },
    { id: 'hook', name: 'Hook strength', weight: 15,
      problem: 'Your first lines give people no reason to stop',
      why: 'The first line decides whether the rest is read. Openers like "Excited to announce" or "Update:" look like every other company post, so thumbs keep moving.' },
    { id: 'specific', name: 'Specifics over buzzwords', weight: 10,
      problem: 'Buzzwords where the detail should be',
      why: 'Words like "seamless" and "game-changing" could describe any product. A number, a name or one real example is what makes a claim believable.' },
    { id: 'story', name: 'Story and first person', weight: 10,
      problem: 'There is no person in these posts',
      why: 'Few of these posts have a person in them. "We" is the right word for what your team built. Use "I" for what you saw, learned or think: that is what people follow a founder for.' },
    { id: 'variety', name: 'Variety', weight: 10,
      problem: 'Every post has the same shape',
      why: 'Similar length, similar format, similar opening. Once readers recognise the pattern they stop reading. Mix one-liners, longer stories, lists and questions.' },
    { id: 'talk', name: 'Conversation starters', weight: 10,
      problem: 'You never invite a reply',
      why: 'Almost none of the posts ask anything, joke about anything or leave room to answer. Replies are how a founder account grows, and people rarely reply to a statement that needs nothing from them.' },
    { id: 'clutter', name: 'Links, hashtags, emoji', weight: 5,
      problem: 'Links, hashtags and emoji are doing the talking',
      why: 'Stacked hashtags, rocket emoji and a link in every post read as marketing. Say the thing in plain words and put the link in a reply or the first comment. Only the post itself can be read here, so a link you already moved there costs nothing.' }
  ];

  var FIX = {
    changelog: ['Stop posting the changelog', 'Try this: move the release into a reply, under a post about why you built it.'],
    beliefs: ['Say what you believe', 'Try this: open one post with "Most teams think ____. I think ____."'],
    hook: ['Earn the first line', 'Try this: start with a claim, a number or a question, not the announcement.'],
    specific: ['Trade the buzzwords for one real detail', 'Try this: put one number, one name or one example in every post.'],
    story: ['Put yourself in it', 'Try this: tell one thing that happened to you this month, and say "I".'],
    variety: ['Change the shape', 'Try this: follow a long post with a one-liner, then a question.'],
    talk: ['Ask for a reply', 'Try this: end one post in three with a question a peer can answer in a line.'],
    clutter: ['Clear the clutter', 'Try this: drop the hashtags and put the link in a reply or the first comment.']
  };

  function analysePost(text, idx) {
    var noUrl = text.replace(URL_RE, ' ');
    var plain = noUrl.replace(VERSION_RE, ' ');
    var p = { idx: idx, text: text, len: text.length, s: {}, f: {} };
    var lastLine = (text.split('\n').filter(function (l) { return l.trim(); }).pop() || '').trim();
    var nW = (noUrl.match(/[A-Za-z0-9'’]+/g) || []).length;
    p.playful = (LAUGH_RE.test(noUrl) && nW >= 8) || SELF_RE.test(noUrl) || WINK_RE.test(text) || (PUNCH_RE.test(lastLine) && lastLine.length <= 90 && lastLine !== text.trim());

    // changelog
    var ch = hits(noUrl, CHANGELOG);
    var be = nW >= 6 ? hits(noUrl, BELIEF) : []; // a stance needs a sentence, not a trigger word
    p.f.changelog = ch; p.f.beliefs = be;
    p.isChangelog = ch.length > 0;
    p.hasBelief = be.length > 0;
    p.changelogLoad = p.isChangelog ? (p.hasBelief || p.playful ? 0.5 : 1) : 0;
    p.s.changelog = !p.isChangelog ? 100 : (p.hasBelief || p.playful ? 50 : clamp(40 - 15 * ch.length, 0, 40));
    p.s.beliefs = p.hasBelief ? 100 : 0;

    // hook
    var fl = firstLine(text), h = 45, hf = [];
    if (WEAK_OPEN_RE.test(fl.replace(/^[^A-Za-z]+/, ''))) { h -= 30; hf.push('opens like an announcement'); }
    if (/^\s*(?:#|@|https?:)/.test(fl) || /^\s*\p{Extended_Pictographic}/u.test(fl)) { h -= 15; hf.push('opens with a tag, link or emoji'); }
    if (hits(fl, CHANGELOG).length) { h -= 15; hf.push('first line is a product update'); }
    if (fl.length > 150) { h -= 15; hf.push('first line runs past 150 characters'); }
    if (fl.length <= 80) h += 10;
    if (/\d/.test(fl.replace(VERSION_RE, ''))) h += 15;
    if (/\?\s*$/.test(fl)) h += 15;
    if (hits(fl, BELIEF).length) h += 20;
    if (CONTRAST_RE.test(fl)) h += 15;
    if (/^\s*["“]?I\b/.test(fl)) h += 10;
    if (!hf.length && h < 60) hf.push('first line makes no claim, asks nothing and holds no number');
    p.s.hook = clamp(h, 0, 100); p.f.hook = hf; p.firstLine = fl;

    // specificity
    var nums = count(plain.replace(MODEL_RE, ' '), /\$?\d[\d,]*(?:\.\d+)?%?/g);
    var eg = count(plain, /\b(?:for example|for instance|e\.g\.)/gi) + (/["“][^"”]{8,}["”]/.test(plain) ? 1 : 0);
    var spec = nums + eg;
    var bz = buzzIn(plain);
    p.f.specific = bz.map(function (w) { return '"' + w + '"'; });
    if (!spec) p.f.specific.push('no number, name or example');
    p.buzz = bz; p.spec = spec;
    p.s.specific = clamp(40 + 25 * Math.min(spec, 2) + (spec >= 3 ? 10 : 0) - 25 * bz.length, 0, 100);

    // story / first person
    var fp = FIRST_RE.test(plain), st = STORY_RE.test(plain), we = WE_RE.test(plain);
    // "we" is the honest word for what a team built, so it is not marked down. Only a post with nobody in it is.
    p.s.story = fp && st ? 100 : fp ? 70 : st && we ? 70 : we ? 55 : st ? 50 : 0;
    p.we = we && !fp;
    p.f.story = fp ? (st || p.hasBelief || p.playful ? [] : ['says "I" but tells no story']) : we ? [] : ['nobody in it: no "I", no "we"'];

    // conversation
    var promo = /\b(?:register now|apply here|sign up|check out|read more|learn more|link in bio)\b/i.test(plain);
    p.hasAsk = ASK_RE.test(plain);
    p.starts = p.hasAsk || p.playful;
    p.s.talk = p.starts ? 100 : 0;
    p.f.talk = p.starts ? [] : [promo ? 'asks for a click, not a reply' : 'ends on a statement'];

    // clutter
    var links = count(text, URL_RE), tags = count(text, HASHTAG_RE), emo = count(text, EMOJI_RE), ments = count(text, MENTION_RE);
    p.links = links; p.tags = tags; p.emoji = emo;
    p.s.clutter = clamp(100 - 25 * links - 15 * tags - 10 * Math.max(0, emo - 1) - (ments > 2 ? 10 : 0), 0, 100);
    p.f.clutter = [];
    if (links) p.f.clutter.push(links + (links === 1 ? ' link' : ' links'));
    if (tags) p.f.clutter.push(tags + (tags === 1 ? ' hashtag' : ' hashtags'));
    if (emo > 1) p.f.clutter.push(emo + ' emoji');

    // format, for variety
    var lines = text.split('\n').filter(function (l) { return l.trim(); });
    var listLines = lines.filter(function (l) { return /^\s*(?:[-•*→>]|\d+[.)])\s+/.test(l); }).length;
    p.format = listLines >= 2 ? 'list' : /\?\s*$/.test(fl) ? 'question-led' : (text.length < 90 && lines.length === 1) ? 'one-liner' : text.length > 240 ? 'long-form' : 'standard';
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    // Points are earned, not handed out for the absence of faults. A post with no stance, story, detail,
    // question or wit gets a quarter of its "clean" marks: being free of announcements is not a virtue on its own.
    p.real = p.hasBelief || (st && (fp || we)) || spec > 0 || p.hasAsk || p.playful;
    if (!p.real) { p.s.changelog *= 0.25; p.s.clutter *= 0.25; p.s.hook *= 0.25; }
    p.marks = findMarks(text);
    p.costs = [];
    if (ch.length) p.costs.push('Announcement words: ' + ch.slice(0, 3).join(', '));
    if (!p.hasBelief && !p.playful) p.costs.push('Takes no side');
    hf.forEach(function (f) { p.costs.push(cap(f)); });
    if (bz.length) p.costs.push(bz.length + (bz.length === 1 ? ' buzzword' : ' buzzwords'));
    // a joke or a salute is not marked for lacking evidence or a narrator
    if (!spec && !p.playful) p.costs.push('No number, name or example');
    if (!p.playful) p.f.story.forEach(function (f) { p.costs.push(cap(f)); });
    p.f.talk.forEach(function (f) { p.costs.push(cap(f)); });
    if (p.f.clutter.length) p.costs.push(cap(p.f.clutter.join(', ')));
    p.goods = [];
    if (p.hasBelief) p.goods.push('Takes a side');
    if (p.playful) p.goods.push('Has a light touch');
    if (p.s.story === 100) p.goods.push('A real story, told as "I"');
    if (spec) p.goods.push(spec === 1 ? 'One real number or example' : spec + ' real numbers or examples');
    if (p.hasAsk) p.goods.push('Invites a reply');
    if (p.s.hook >= 70) p.goods.push('The first line earns the stop');
    p.opener = (text.replace(/^[^A-Za-z0-9]+/, '').split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z0-9']/g, '');
    return p;
  }

  function score(raw) {
    var parsed = parsePosts(raw);
    if (parsed.error) return { error: parsed.error };
    var posts = parsed.posts.map(analysePost), n = posts.length;
    var W = {}; DIMS.forEach(function (d) { W[d.id] = d.weight; });

    // per-post composite (variety is feed-level, left out)
    posts.forEach(function (p) {
      var t = 0, w = 0;
      Object.keys(p.s).forEach(function (k) { t += p.s[k] * W[k]; w += W[k]; });
      p.composite = t / w;
    });

    var sub = {}, line = {};
    var nCh = posts.filter(function (p) { return p.isChangelog; }).length;
    var load = posts.reduce(function (s, p) { return s + p.changelogLoad; }, 0) / n;
    var nReal = posts.filter(function (p) { return p.real; }).length, earned = 0.25 + 0.75 * nReal / n;
    sub.changelog = clamp(100 - Math.max(0, load - 0.1) / 0.5 * 100, 0, 100) * earned;
    line.changelog = nCh === 0 ? 'None of your ' + n + ' posts read as a product announcement.'
      : nCh + ' of your ' + n + ' posts read as announcements (versions, "shipped", "now live", "excited to announce").' + (nCh / n <= 0.2 ? ' That is a healthy amount.' : '');
    if (nReal < n) line.changelog += ' ' + (n - nReal) + (n - nReal === 1 ? ' post has' : ' posts have') + ' no stance, story, detail or question, so the clean marks are scaled down.';

    var nBe = posts.filter(function (p) { return p.hasBelief; }).length;
    var nLight = posts.filter(function (p) { return p.playful && !p.hasBelief; }).length, nCount = Math.max(1, n - nLight);
    sub.beliefs = clamp(nBe / nCount / 0.5 * 100, 0, 100);
    line.beliefs = nBe + ' of ' + nCount + ' posts take a stance ("I think", "most people", "the problem with", "never"). Half or more earns full marks.' + (nLight ? ' ' + nLight + (nLight === 1 ? ' light post was' : ' light posts were') + ' left out of the count: a joke does not need a stance.' : '');

    sub.hook = mean(posts.map(function (p) { return p.s.hook; }));
    var weakOpen = posts.filter(function (p) { return p.s.hook < 40; }).length;
    line.hook = weakOpen === 0 && sub.hook < 70 ? 'No first line opens like an announcement, but few of them make a claim, ask a question or carry a number.'
      : weakOpen === 0 ? 'Every first line gives a reason to keep reading: a claim, a number, a question or a turn.'
      : weakOpen + ' of ' + n + ' first lines open like an announcement or say nothing a stranger would stop for.';

    sub.specific = mean(posts.map(function (p) { return p.s.specific; }));
    var nBz = posts.reduce(function (s, p) { return s + p.buzz.length; }, 0);
    var nSp = posts.filter(function (p) { return p.spec > 0; }).length;
    line.specific = nSp + ' of ' + n + ' posts contain a concrete number or example; ' + (nBz === 0 ? 'no buzzwords found.' : nBz + (nBz === 1 ? ' buzzword' : ' buzzwords') + ' found ("seamless", "leverage" and friends).');

    sub.story = mean(posts.map(function (p) { return p.s.story; }));
    var nI = posts.filter(function (p) { return !p.we && p.s.story >= 70; }).length;
    var nSt = posts.filter(function (p) { return p.s.story === 100; }).length;
    var nWe = posts.filter(function (p) { return p.we; }).length;
    line.story = nI + ' of ' + n + ' posts speak as "I"' + (nWe ? ', ' + nWe + ' as "we" for the team' : '') + '; ' + nSt + (nSt === 1 ? ' tells' : ' tell') + ' something that happened to you.';

    var lens = posts.map(function (p) { return p.len; }), m = mean(lens);
    var sd = Math.sqrt(mean(lens.map(function (l) { return (l - m) * (l - m); })));
    var cv = m ? sd / m : 0;
    var formats = {}; posts.forEach(function (p) { formats[p.format] = (formats[p.format] || 0) + 1; });
    var nFmt = Object.keys(formats).length;
    var openers = {}; posts.forEach(function (p) { openers[p.opener] = 1; });
    var openShare = Object.keys(openers).length / n;
    sub.variety = clamp(40 * Math.min(1, cv / 0.6) + 35 * Math.min(1, (nFmt - 1) / 3) + 25 * clamp((openShare - 0.4) / 0.5, 0, 1), 0, 100);
    line.variety = nFmt + (nFmt === 1 ? ' format' : ' formats') + ' across ' + n + ' posts (' + Object.keys(formats).join(', ') + '); lengths run from ' + Math.min.apply(null, lens) + ' to ' + Math.max.apply(null, lens) + ' characters.';

    // Long-form writers (LinkedIn, Facebook) post at one length by habit. Judge them on how differently their posts open, not on length or shape.
    var nLong = formats['long-form'] || 0;
    if (nLong / n > 0.5) {
      var longMark = 45 + 40 * clamp((openShare - 0.4) / 0.5, 0, 1);
      if (longMark > sub.variety) { sub.variety = longMark; line.variety = nLong + ' of ' + n + ' posts are long-form, so this was judged on how differently they open, not on length.'; }
    }

    if (n < 3) { sub.variety = 60; line.variety = 'Needs 3 or more posts to judge, so this got a neutral mark.'; }
    sub.variety *= earned;

    var nAsk = posts.filter(function (p) { return p.starts; }).length;
    sub.talk = clamp(nAsk / n / 0.3 * 100, 0, 100);
    line.talk = nAsk + ' of ' + n + ' posts ask a question, invite a reply or land a joke. Three in ten earns full marks.';

    sub.clutter = mean(posts.map(function (p) { return p.s.clutter; }));
    var tl = 0, tt = 0, te = 0; posts.forEach(function (p) { tl += p.links; tt += p.tags; te += p.emoji; });
    line.clutter = tl + (tl === 1 ? ' link, ' : ' links, ') + tt + (tt === 1 ? ' hashtag and ' : ' hashtags and ') + te + ' emoji across ' + n + ' posts.' + (tl + tt + te === 0 ? ' Clean.' : '');

    var dims = DIMS.map(function (d) {
      var s = Math.round(sub[d.id]);
      return { id: d.id, name: d.name, weight: d.weight, score: s, points: Math.round(s * d.weight / 10) / 10, line: line[d.id], problem: d.problem, why: d.why };
    });
    var total = Math.round(dims.reduce(function (s, d) { return s + d.points; }, 0));

    // three lowest dimensions; ties go to the heavier weight
    var ranked = dims.filter(function (d) { return n >= 3 || d.id !== 'variety'; }).sort(function (a, b) { return a.score - b.score || b.weight - a.weight; });
    var used = {};
    var problems = ranked.slice(0, 3).map(function (d) {
      var pool;
      if (d.id === 'variety') {
        var top = Object.keys(formats).sort(function (a, b) { return formats[b] - formats[a]; })[0];
        var med = lens.slice().sort(function (a, b) { return a - b; })[Math.floor(n / 2)];
        pool = posts.filter(function (p) { return p.format === top; }).map(function (p) { return { p: p, k: Math.abs(p.len - med) }; });
        pool.sort(function (a, b) { return a.k - b.k; });
        pool = pool.map(function (x) { return x.p; });
      } else {
        pool = posts.slice().sort(function (a, b) { return a.s[d.id] - b.s[d.id] || a.composite - b.composite; });
        var worst = pool[0].s[d.id];
        var near = pool.filter(function (p) { return p.s[d.id] <= worst + 15; });
        var fresh = near.filter(function (p) { return !used[p.idx]; });
        pool = fresh.length ? fresh : near;
      }
      var off = pool.filter(function (p) { return !used[p.idx]; })[0] || pool[0];
      used[off.idx] = 1;
      var flags;
      if (d.id === 'variety') flags = [formats[off.format] + ' of your ' + n + ' posts share this "' + off.format + '" shape'];
      else if (d.id === 'beliefs') flags = off.hasBelief ? [] : ['no stance words found'];
      else flags = off.f[d.id] || [];
      if (d.id === 'specific' && nBz === 0) {
        d = { id: d.id, score: d.score, problem: 'Not enough concrete detail', why: 'No buzzwords, which is good, but several posts make a claim with no number, name or example behind it. One real detail per post is what makes an opinion believable.' };
      }
      return { id: d.id, title: d.problem, why: d.why, score: d.score, minor: d.score >= 70, post: off.text, postNo: off.idx + 1, flags: flags };
    });

    var fixes = dims.filter(function (d) { return n >= 3 || d.id !== 'variety'; })
      .map(function (d) { return { id: d.id, gain: Math.round(d.weight - d.points), title: FIX[d.id][0], tryThis: FIX[d.id][1], line: d.line }; })
      .filter(function (f) { return f.gain >= 1; })
      .sort(function (a, b) { return b.gain - a.gain; }).slice(0, 3);

    // Only an announcement can be rebuilt by rule: the fix is a change of order. A joke, a one-liner or an opinion is left alone.
    var fit = posts.filter(function (p) { return (p.isChangelog || p.s.hook < 40) && !p.playful && bodyOf(p).length >= 2; })
      .sort(function (a, b) { return a.composite - b.composite; });
    // the post the writer is handed to fix themselves: the announcement if there is one, else the weakest post that is not a joke
    var open = posts.filter(function (p) { return !p.playful && p.costs.length; }).sort(function (a, b) { return a.composite - b.composite; });
    var workOn = fit[0] || open[0] || null;
    return { total: total, dims: dims, problems: problems, fixes: fixes, work: workOn ? { postNo: workOn.idx + 1, text: workOn.text } : null, rewrite: fit.length ? restructure(fit[0]) : { none: true }, n: n, note: parsed.note, verdict: verdict(total), posts: posts };
  }

  function verdict(t) {
    if (t < 35) return { stage: 1, stageName: 'Uncarved', alt: 'An uncarved block of marble.', card: 'Release notes with a profile photo.', title: 'Your feed is release notes with a profile photo', body: 'People know what you shipped. Nobody knows what you believe, so there is nothing to agree with, argue with or follow. The stone has not been touched.' };
    if (t < 55) return { stage: 2, stageName: 'Rough cut', alt: 'A block of marble with the first rough cuts of a bust.', card: 'The first cuts are in.', title: 'The first cuts are in', body: 'There are signs of a person in here, but the announcements are louder. A stranger still could not say what you stand for. The shape is there; the face is not.' };
    if (t < 75) return { stage: 3, stageName: 'Taking shape', alt: 'A marble bust with the face roughly cut in flat planes.', card: 'A voice is forming.', title: 'A voice is forming', body: 'Some of these posts sound like someone with a point of view. The job now is to make that the rule, not the exception.' };
    return { stage: 4, stageName: 'Finished', alt: 'A finished marble portrait bust.', card: 'People know what I believe.', title: 'People know what you believe', body: 'This reads like a founder with opinions, not a release feed. The gaps below are polish, not rescue.' };
  }

  /* ---------- restructure the weakest post ---------- */
  function cleanPost(text) {
    var t = text.replace(URL_RE, ' ').replace(HASHTAG_RE, ' ').replace(EMOJI_RE, ' ').replace(/[‍️]/g, '');
    return t.replace(/[ \t]+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').replace(/\s*[:→>-]+\s*$/gm, '').trim();
  }
  function stripHype(s) {
    var out = s
      .replace(/^(?:(?:we're|we are|i'm|i am|so|super|very|really)\s+)*(?:excited|thrilled|proud|happy|delighted|pleased|stoked)\s+to\s+(?:announce|share|introduce|say|reveal|launch|unveil)\s*(?:that\s+)?(?:our\s+)?[:,]?\s*/i, '')
      .replace(/^(?:announcing|introducing|new feature|product update|update|reminder|big news|huge news|psa)\s*[:!—-]*\s*/i, '');
    out = out.trim();
    return out ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  }
  function bodyOf(p) {
    return sentences(cleanPost(p.text)).map(stripHype).filter(function (s) { return s.replace(/[^A-Za-z0-9]/g, '').length > 2; });
  }
  function restructure(p) {
    var sents = bodyOf(p);
    var belief = null, why = null, question = null, proof = [];
    sents.forEach(function (s) {
      if (!question && /\?\s*$/.test(s)) { question = s; return; }
      if (!belief && hits(s, BELIEF).length && !hits(s, CHANGELOG).length) { belief = s; return; }
      if (!why && /\b(?:because|which means|so that|the reason|that's why)\b/i.test(s)) { why = s; return; }
      proof.push(s);
    });
    var proofText = proof.slice(0, 3).join(' ');
    var steps = [
      { label: '1. Belief line', yours: belief, fill: 'Open with what you believe, not what you built. Try: "Most [your customers] think ____. I think ____."' },
      { label: '2. Why', yours: why, fill: 'One sentence on what you saw that made you believe it. Try: "I kept watching people ____."' },
      { label: '3. Proof', yours: proofText || null, fill: 'The thing you built or the number you hit goes here, as evidence for the belief.', lead: proofText ? 'Your announcement moves down here, as evidence:' : '' },
      { label: '4. Question', yours: question, fill: 'End on something a peer can answer in one line. Try: "How are you handling ____?"' }
    ];
    var tidy = [];
    if (p.buzz.length) tidy.push('Cut ' + p.buzz.map(function (w) { return '"' + w + '"'; }).join(', ') + ' and say what actually happens instead.');
    if (p.links) tidy.push('Move the link into a reply under the post.');
    if (p.tags) tidy.push('Drop the hashtags.');
    if (p.emoji > 1) tidy.push('One emoji at most.');
    var d = makeDraft(p, belief, why, proof, question);
    return { postNo: p.idx + 1, before: p.text, steps: steps, tidy: tidy, draft: d.text, slot: d.slot, asked: d.asked };
  }

  /* The draft uses only the writer's own sentences. Nothing is guessed on their behalf:
     if the post holds no belief, the first line is left as a marked blank for them to fill.
     The closing question is the one thing added, and only where the kind of post makes it a fair one. */
  var SLOT = '[Your first line: why this matters to you, in your own words.]';
  var CLOSERS = [
    [/\bhiring\b|\bapply here\b|\bjoin (?:our|the) team\b/i, 'What is the one thing you never compromise on when you hire?'],
    [/\bpartner(?:ship|ed|ing)?\b|\bcollaboration with\b/i, 'What makes a partnership worth it to you?'],
    [/\bwebinar\b|\bregister now\b|\blivestream\b|\bworkshop\b|\bAMA\b/i, 'What do you want covered?'],
    [/\bbug ?fix|\bhotfix|\bfaster\b|\bfixed\b|\bimprov/i, 'What should we fix next?'],
    [/\bnow (?:live|supports?|available)|\blaunch|\bis (?:finally )?here\b|\brolling out|\bnew (?:feature|release)/i, 'What is the first thing you would try it on?']
  ];
  function makeDraft(p, belief, why, proof, question) {
    var close = null;
    if (!question) CLOSERS.forEach(function (c) { if (!close && c[0].test(p.text)) close = c[1]; });
    var facts = proof.filter(function (s) { return buzzIn(s).length < 2; });
    if (!facts.length) facts = proof;
    var body = [why].concat(facts.slice(0, 3)).filter(Boolean).join(' ');
    return { text: [belief || SLOT, body, question || close].filter(Boolean).join('\n\n'), slot: !belief, asked: !question && !!close };
  }
  /* ---------- example (made up; Quillmoth is not a real company) ---------- */
  var EXAMPLE = [
    'Excited to announce Quillmoth v2.3 is now live! 🚀🚀 Faster sync, a new dashboard and bug fixes. https://quillmoth.example/changelog #AI #buildinpublic',
    'Thrilled to share that Quillmoth now supports seamless integration with your favourite tools. A game-changing step for our revolutionary platform. 🔥',
    'Last month a customer told me she cancelled because our onboarding took 40 minutes. She was right. We cut it to 6.'
  ].join('\n\n');
  // More made-up feeds for the "See an example" button, one click each, so every score band gets shown.
  // Scores when written (13 Dec 2026): quillmoth 17, pikewater 87, fernwick 47, loomhaven 68, tallowbay 49, brinecast 57.
  var EXAMPLES = [
    { handle: 'quillmoth', text: EXAMPLE },
    { handle: 'pikewater', text: [
      'Most teams think they need more features. I think they need fewer. We deleted 14 last year and support tickets halved.',
      'Last week I watched a customer use our product for 30 minutes without saying a word. It was the most useful meeting of my year. When did you last watch someone use yours?',
      'Never hire for a role you have not done badly yourself first. I learned that after two bad hires in 2023.'
    ].join('\n\n') },
    { handle: 'fernwick', text: [
      'Excited to announce Fernwick 2.0 is now live! Faster exports and a new billing page.',
      'I think most onboarding flows are too long. We cut ours from 9 steps to 3 last month.',
      'We added calendar sync to the app this week.'
    ].join('\n\n') },
    { handle: 'loomhaven', text: [
      'I was wrong about free trials. We removed ours in March and signups dropped 60%. What would you have done?',
      'Thrilled to share our new partnership with a payments provider. A game-changing step for our platform.',
      'Nobody reads onboarding emails. We replaced 5 of ours with one 40 second video.'
    ].join('\n\n') },
    { handle: 'tallowbay', text: [
      'We shipped offline mode today. It took four months longer than planned, and I think that was my fault.',
      'A customer told me last week that she exports everything to a spreadsheet anyway. That one stung. What do your customers do behind your back?',
      'Now live: team folders, shared links and a faster search.'
    ].join('\n\n') },
    { handle: 'brinecast', text: [
      'Most founders think churn is a pricing problem. I think it is an onboarding problem.',
      'Last month a customer cancelled after 3 days. I called her. She never found the import button.',
      'We shipped a new import flow today. It is now live for all users.'
    ].join('\n\n') }
  ];
const api: { score: (raw: string) => any; parsePosts: (raw: string) => any; splitInput: (raw: string) => any; resolveLinks: (split: any) => Promise<any>; DIMS: any[]; EXAMPLE: string; EXAMPLES: { handle: string; text: string }[] } = { score, parsePosts, splitInput, resolveLinks, DIMS, EXAMPLE, EXAMPLES };
const s = api.score, pp = api.parsePosts, si = api.splitInput, rl = api.resolveLinks, D = api.DIMS, E = api.EXAMPLE, ES = api.EXAMPLES;
export { s as score, pp as parsePosts, si as splitInput, rl as resolveLinks, D as DIMS, E as EXAMPLE, ES as EXAMPLES };
