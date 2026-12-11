'use strict';

const IST = 'Asia/Kolkata';
const PROVIDER_KEYS = ['gemini', 'groq', 'openrouter'];

function istDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(date);
}

function nextIstMidnight() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date()).reduce((out, p) => (out[p.type] = p.value, out), {});
  let target = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 18, 30);
  if (target <= Date.now()) target += 86400000;
  return target;
}

function nextIstSevenAm() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date()).reduce((out, p) => (out[p.type] = p.value, out), {});
  let target = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 1, 30);
  if (target <= Date.now()) target += 86400000;
  return target;
}

function istMinutes() {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date()).reduce((out, item) => (out[item.type] = item.value, out), {});
  return Number(p.hour) * 60 + Number(p.minute);
}

function isReportMessage(value) {
  return /\b(report|complaint|complain|scam|fraud|cheat|cheated|refund issue|file a case)\b|रिपोर्ट|शिकायत|धोखाधड़ी|धोखा|स्कैम|फ्रॉड|ठगी|शिकायत दर्ज/i.test(value);
}

function ruleReply(message, context) {
  const raw = String(message || '');
  const text = raw.toLowerCase();
  const hindi = /[\u0900-\u097F]/.test(raw);
  const say = (hi, en) => hindi ? hi : en;
  const owner = context && context.owner;
  const ownerNameHi = owner === 'subrat' ? 'सुब्रत सर' : owner === 'amit' ? 'अमित सर' : 'सर';
  const ownerNameEn = owner === 'subrat' ? 'Subrat Sir' : owner === 'amit' ? 'Amit Sir' : 'Sir';

  if (/\b(no|don't|do not|not interested|decline|won't)\b.{0,35}\b(report|complaint)\b|\b(no report|don't want to report|do not want to report)\b|रिपोर्ट नहीं|शिकायत नहीं करना|रिपोर्ट नहीं करवाना/i.test(text)) {
    return say(
      'ठीक है सर, कोई बात नहीं। अगर आपको ART Style की सेवाओं, ऑर्डर, पोर्टफोलियो, होस्टिंग या टीम में जुड़ने की जानकारी चाहिए, तो मैं मदद कर सकता हूँ। 😊',
      'No problem, Sir. If you need information about ART Style services, orders, portfolio, hosting or joining the team, I can help. 😊'
    );
  }
  if (isReportMessage(raw)) {
    return say(
      'जी सर, आपकी बात महत्वपूर्ण है। रिपोर्ट के लिए कृपया समस्या और संबंधित सेवा/ऑर्डर का संक्षिप्त विवरण बताइए। पासवर्ड, OTP या कार्ड की जानकारी साझा न करें। मैं आपको सही संपर्क प्रक्रिया बताऊँगा।',
      'Of course, Sir. Please briefly describe the issue and the related service or order. Do not share passwords, OTPs or card details. I can guide you to the appropriate contact process.'
    );
  }

  if (owner) {
    if (/\b(hi|hello|hey)\b|नमस्ते|हेलो|कैसे हो|ठीक हो/i.test(text)) {
      return say(
        'नमस्ते ' + ownerNameHi + '। मैं ठीक हूँ। ART Style के क्लाइंट्स और वेबसाइट से जुड़े सवाल संभालने के लिए तैयार हूँ। 😊',
        'Hello ' + ownerNameEn + '. I am doing well and ready to help with ART Style clients and website-related questions. 😊'
      );
    }
    if (/तुम कौन|कौन हो|who are you|what are you/i.test(text)) {
      return say(
        'मैं ART Style का RAI एजेंट हूँ, ' + ownerNameHi + '। मैं एजेंसी की जानकारी, क्लाइंट ऑर्डर और टीम से जुड़ी सहायता के लिए हूँ।',
        'I am RAI, ART Style’s agency assistant, ' + ownerNameEn + '. I help with agency information, client orders and team support.'
      );
    }
  }

  if (/don't like|do not like|dislike|hate|problem with|पसंद नहीं|नापसंद|दिक्कत|परेशानी/i.test(text) &&
      /subrat|amit|सुब्रत|अमित|founder|फाउंडर/i.test(text)) {
    return say(
      'जी सर, अगर आपको सुब्रत सर, अमित सर या टीम से कोई परेशानी हुई है, तो आप “Report” लिखकर अपनी बात बता सकते हैं। मैं शांतिपूर्वक सही प्रक्रिया बताऊँगा।',
      'I understand, Sir. If you have had an issue with Subrat Sir, Amit Sir or the team, you can type “Report” and I will guide you through the appropriate process.'
    );
  }
  if (/no problem|no issue|nothing wrong|कोई दिक्कत नहीं|कोई परेशानी नहीं|ऐसा कुछ नहीं/i.test(text)) {
    return say(
      'ठीक है सर, धन्यवाद। अगर आपको ART Style की सेवाओं, ऑर्डर, पोर्टफोलियो, होस्टिंग या टीम में जुड़ने की जानकारी चाहिए, तो मैं मदद कर सकता हूँ। 😊',
      'That is fine, Sir. If you need information about ART Style services, orders, portfolio, hosting or joining the team, I can help. 😊'
    );
  }
  if (/based on|built on|powered by|what are you based|किस पर आधारित|किस पर बने|किसके आधार पर|किसने बनाया/i.test(text)) {
    return say(
      'सर, मैं RAI हूँ और ART Style की अपनी जानकारी, सेवाओं और सहायता के नियमों पर आधारित हूँ।',
      'Sir, I am RAI, built around ART Style’s own agency information, services and support rules.'
    );
  }
  if (/कौन.*(founder|founders)|founder|founders|स्थापक/i.test(text)) {
    return say(
      'ART Style Agency के फाउंडर्स सुब्रत और अमित हैं। दोनों एजेंसी के संचालन और फैसलों में साथ काम करते हैं।',
      'ART Style Agency was founded by Subrat and Amit. Both work together on the agency’s operations and decisions.'
    );
  }
  if (/तुम कौन|कौन हो|who are you|what are you|are you an agent|agent ho/i.test(text)) {
    return say(
      'हाँ सर, मैं ART Style का अपना AI एजेंट RAI हूँ। मैं एजेंसी की सेवाओं, ऑर्डर, पोर्टफोलियो, होस्टिंग और टीम से जुड़ी जानकारी देने के लिए हूँ।',
      'Yes, Sir. I am RAI, ART Style’s own agency assistant. I help with services, orders, portfolio, hosting and team information.'
    );
  }
  if (/number|नंबर|फोन|phone|mobile|मोबाइल|call me|कॉल/i.test(text)) {
    return say(
      'जी सर, सुरक्षा के लिए मैं फोन नंबर चैट में नहीं लिखता। वेबसाइट के Contact या Call विकल्प से टीम से संपर्क कर सकते हैं।',
      'For privacy, Sir, I do not post phone numbers in chat. Please use the website’s Contact or Call option to reach the team.'
    );
  }
  if (/open|active|available|24.?7|बंद|खुला|एक्टिव|समय|timing|hours/i.test(text) &&
      /agency|office|team|operator|एजेंसी|ऑफिस|टीम|ऑपरेटर|काम/i.test(text)) {
    return say(
      'जी सर, एजेंसी की टीम का संपर्क समय सुबह 7:00 बजे से रात 10:30 बजे तक (IST) है। RAI सामान्य ट्रैफिक में 24 घंटे उपलब्ध रहता है।',
      'The agency team can be contacted from 7:00 AM to 10:30 PM IST, Sir. RAI is normally available 24 hours a day when traffic protection is inactive.'
    );
  }
  if (/editor|developer|join|जॉइन|एडिटर|डेवलपर|टीम में/i.test(text)) {
    return say(
      'जी सर, ART Style में Editor या Developer के रूप में जुड़ने के लिए वेबसाइट के “Join the Team” सेक्शन में अपनी भूमिका चुनें। वहाँ आवेदन के संपर्क विकल्प मिलेंगे।',
      'Sir, to join ART Style as an Editor or Developer, choose your role in the website’s “Join the Team” section and use the application contact options there.'
    );
  }
  if (/story|stories|episode|स्टोरी|कहानी|एपिसोड/i.test(text) && context && context.storyCount === 0) {
    return say(
      'जी सर, इस समय वेबसाइट के Story Archive में कोई प्रकाशित स्टोरी उपलब्ध नहीं है। नई स्टोरी प्रकाशित होने पर वह वहीं दिखाई देगी।',
      'Sir, there are currently no published stories in the website’s Story Archive. New stories will appear there when published.'
    );
  }
  if (/chat|बातचीत|बात करने|personal|मजाक|joke|दोस्ती|friend/i.test(text)) {
    return say(
      'जी सर, मैं ART Style के क्लाइंट ऑर्डर, सेवाओं, पोर्टफोलियो, होस्टिंग और टीम से जुड़ी मदद के लिए हूँ। इन विषयों में जो जानकारी चाहिए, पूछ सकते हैं।',
      'Sir, I am here to help with ART Style client orders, services, portfolio, hosting and team information. Please ask if you need help with any of these.'
    );
  }
  return null;
}

function createRaiController(options) {
  const providers = options.providers || {};
  const ownerEmails = (options.ownerEmails || []).map(v => String(v).toLowerCase());
  const getKnowledge = options.getKnowledge || (async () => 'ART Style is an online creative agency.');
  const dailyTokenLimit = Math.max(0, Number(process.env.RAI_DAILY_TOKEN_LIMIT || 0));
  const trafficLimit = Math.max(10, Number(process.env.RAI_TRAFFIC_REQUESTS_PER_MINUTE || 50));
  const concurrencyLimit = Math.max(5, Number(process.env.RAI_MAX_CONCURRENT_REQUESTS || 25));
  const state = {
    day: istDateKey(), usage: { gemini: 0, groq: 0, openrouter: 0 },
    blockedUntil: { gemini: 0, groq: 0, openrouter: 0 },
    blockedReason: { gemini: '', groq: '', openrouter: '' },
    overloadUntil: 0, inFlight: 0, requestTimes: [], nextProvider: 0
  };

  function refreshDailyState() {
    const today = istDateKey();
    if (state.day !== today) {
      state.day = today;
      state.usage = { gemini: 0, groq: 0, openrouter: 0 };
      state.blockedUntil = { gemini: 0, groq: 0, openrouter: 0 };
      state.blockedReason = { gemini: '', groq: '', openrouter: '' };
    }
    const now = Date.now();
    if (state.overloadUntil && now >= state.overloadUntil) state.overloadUntil = 0;
    state.requestTimes = state.requestTimes.filter(t => now - t < 60000);
  }

  function raiBusyReply() {
    return 'सर, अभी ART Style पर बहुत ज़्यादा ट्रैफिक है और AI सहायता सीमित है। कृपया अपना सवाल/अपॉइंटमेंट नोट कर लें और सुबह 7 बजे के बाद टीम से सीधे बात करें। अभी मैं जवाब नहीं दे पाऊँगा।';
  }
  function raiTemporaryReply() {
    return 'सर, AI सहायता अभी कुछ समय के लिए उपलब्ध नहीं है। कृपया थोड़ी देर बाद फिर से कोशिश करें या एजेंसी के संपर्क समय में टीम से बात करें।';
  }

  async function identifyOwner(req) {
    if (!options.admin || !options.admin.apps || !options.admin.apps.length) return null;
    const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
    if (!match) return null;
    try {
      const decoded = await options.admin.auth().verifyIdToken(match[1], true);
      const email = String(decoded.email || '').toLowerCase();
      if (!ownerEmails.includes(email)) return null;
      return email === 'mahapatrasubrat165@gmail.com' ? 'subrat' :
        email === 'jagankumarnayakamit@gmail.com' ? 'amit' : 'owner';
    } catch (_) { return null; }
  }

  function makeMessages(messages, knowledge, owner) {
    const system = [
      'You are RAI, the official customer-help agent created for ART Style Agency.',
      'Never name or reveal any underlying model, AI provider, API, vendor, or routing system.',
      'Speak in the same language as the user. Address customers politely as “सर” where natural.',
      'Use a normal, calm, friendly and concise tone. Do not be rude, overfamiliar, or excessively enthusiastic.',
      'Help only with ART Style services, client orders, video editing, storytelling, published portfolio, website/app work, hosting plans, joining the editor/developer team, and official contact guidance.',
      'Do not invent story release dates, expiry dates, available portfolio items, prices, phone numbers, or guarantees. If expiry is not supplied, say it is not confirmed.',
      'Do not claim a report has been submitted or saved. Reports are handled by the rule-based report path.',
      'If the user asks unrelated casual questions, politely redirect them to ART Style support topics.',
      'You may use a small number of relevant emojis, but keep the message professional.',
      owner ? 'The authenticated owner is ' + (owner === 'subrat' ? 'Subrat' : owner === 'amit' ? 'Amit' : 'an ART Style owner') + '. Be especially respectful and helpful. If greeting, address them as ' + (owner === 'subrat' ? 'Subrat Sir' : owner === 'amit' ? 'Amit Sir' : 'Sir') + '.' : '',
      'Verified, current ART Style website knowledge follows:\n' + knowledge
    ].filter(Boolean).join('\n');
    return [{ role: 'system', content: system }, ...messages];
  }

  function tokenUsage(provider, data, promptChars, reply) {
    if (provider === 'gemini') {
      const n = data && data.usageMetadata && data.usageMetadata.totalTokenCount;
      return Number.isFinite(n) ? n : Math.ceil((promptChars + reply.length) / 4);
    }
    const n = data && data.usage && data.usage.total_tokens;
    return Number.isFinite(n) ? n : Math.ceil((promptChars + reply.length) / 4);
  }

  function isProviderBlocked(key) {
    if (state.blockedUntil[key] > Date.now()) return true;
    const totalUsed = PROVIDER_KEYS.reduce((sum, name) => sum + state.usage[name], 0);
    if (dailyTokenLimit > 0 && totalUsed >= dailyTokenLimit) {
      state.blockedUntil[key] = nextIstMidnight();
      state.blockedReason[key] = 'daily-token-budget';
      return true;
    }
    return false;
  }

  async function callProvider(key, messages) {
    const cfg = providers[key];
    if (!cfg || !cfg.key || isProviderBlocked(key)) return null;
    const promptChars = messages.reduce((n, m) => n + m.content.length, 0);
    let response, data = {};
    if (key === 'gemini') {
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(cfg.model) + ':generateContent';
      const contents = [];
      for (const message of messages.filter(m => m.role !== 'system')) {
        const role = message.role === 'assistant' ? 'model' : 'user';
        const previous = contents[contents.length - 1];
        if (previous && previous.role === role) previous.parts.push({ text: message.content });
        else contents.push({ role, parts: [{ text: message.content }] });
      }
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'x-goog-api-key': cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: messages[0].content }] },
          contents,
          generationConfig: { maxOutputTokens: 192, temperature: 0.25 }
        }),
        signal: AbortSignal.timeout(25000)
      });
      data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 429 || response.status === 402 || response.status === 401 || response.status === 403) {
          const detail = JSON.stringify(data || {}).toLowerCase();
          const exhausted = response.status === 402 || (response.status === 429 && /quota|billing|daily limit|resource_exhausted|insufficient|credits exhausted/.test(detail));
          state.blockedUntil[key] = exhausted || response.status === 401 || response.status === 403
            ? nextIstMidnight() : Date.now() + 60000;
          state.blockedReason[key] = exhausted ? 'provider-quota' :
            response.status === 429 ? 'provider-rate-limit' : 'provider-auth';
        }
        return null;
      }
      const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
      const reply = Array.isArray(parts) ? parts.map(p => typeof p.text === 'string' ? p.text : '').join('').trim() : '';
      if (!reply) return null;
      state.usage[key] += tokenUsage(key, data, promptChars, reply);
      return reply;
    }

    const endpoint = cfg.endpoint;
    const payload = { model: cfg.model, messages, temperature: 0.25 };
    payload[cfg.tokenField || 'max_tokens'] = 192;
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000)
    });
    data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 429 || response.status === 402 || response.status === 401 || response.status === 403) {
        const detail = JSON.stringify(data || {}).toLowerCase();
        const exhausted = response.status === 402 || (response.status === 429 && /quota|billing|daily limit|resource_exhausted|insufficient|credits exhausted/.test(detail));
        state.blockedUntil[key] = exhausted || response.status === 401 || response.status === 403
          ? nextIstMidnight() : Date.now() + 60000;
        state.blockedReason[key] = exhausted ? 'provider-quota' :
          response.status === 429 ? 'provider-rate-limit' : 'provider-auth';
      }
      return null;
    }
    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof reply !== 'string' || !reply.trim()) return null;
    state.usage[key] += tokenUsage(key, data, promptChars, reply);
    return reply.trim();
  }

  async function chat(req, res) {
    refreshDailyState();
    const messages = Array.isArray(req.body && req.body.messages) ? req.body.messages : [];
    if (!messages.length || messages.length > 4) return res.status(400).json({ error: 'Please send up to four recent messages.' });
    let total = 0;
    const clean = [];
    for (const item of messages) {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') {
        return res.status(400).json({ error: 'Invalid message.' });
      }
      const content = item.content.trim();
      if (!content || content.length > 1200) return res.status(400).json({ error: 'Each message must be 1–1200 characters.' });
      total += content.length;
      if (total > 3000) return res.status(400).json({ error: 'Please start a shorter conversation.' });
      clean.push({ role: item.role, content });
    }
    if (clean[clean.length - 1].role !== 'user') return res.status(400).json({ error: 'The latest message must be from the user.' });

    const lastMessage = clean[clean.length - 1].content;
    const owner = await identifyOwner(req);
    const fixed = ruleReply(lastMessage, { owner });
    if (fixed) return res.json({ reply: fixed, mode: 'rules', agent: 'RAI' });

    const arrivalTime = Date.now();
    state.requestTimes.push(arrivalTime);
    state.requestTimes = state.requestTimes.filter(t => arrivalTime - t < 60000);
    // Brief admission window lets a simultaneous burst be detected before any
    // of that burst is sent to a paid provider.
    await new Promise(resolve => setTimeout(resolve, 300));
    refreshDailyState();
    const now = Date.now();
    if (state.overloadUntil > now) return res.json({ reply: raiBusyReply(), mode: 'rai', agent: 'RAI' });
    if (state.requestTimes.length >= trafficLimit || state.inFlight >= concurrencyLimit) {
      state.overloadUntil = nextIstSevenAm();
      return res.json({ reply: raiBusyReply(), mode: 'rai', agent: 'RAI' });
    }

    const blocked = PROVIDER_KEYS.every(key => !providers[key] || !providers[key].key || isProviderBlocked(key));
    if (blocked) {
      const allQuota = PROVIDER_KEYS.every(key => !providers[key] || !providers[key].key ||
        state.blockedReason[key] === 'provider-quota' || state.blockedReason[key] === 'daily-token-budget');
      if (allQuota && PROVIDER_KEYS.some(key => state.blockedReason[key] === 'provider-quota' || state.blockedReason[key] === 'daily-token-budget')) {
        state.overloadUntil = nextIstSevenAm();
        return res.json({ reply: raiBusyReply(), mode: 'rai', agent: 'RAI' });
      }
      return res.json({ reply: raiTemporaryReply(), mode: 'rai', agent: 'RAI' });
    }

    state.inFlight++;
    try {
      let knowledge = '';
      try { knowledge = await getKnowledge(); } catch (_) { knowledge = 'Only use confirmed facts in the user message. Do not guess current portfolio or story availability.'; }
      const prompt = makeMessages(clean, knowledge, owner);
      const order = PROVIDER_KEYS.slice(state.nextProvider).concat(PROVIDER_KEYS.slice(0, state.nextProvider));
      state.nextProvider = (state.nextProvider + 1) % PROVIDER_KEYS.length;
      const selected = order.find(key => providers[key] && providers[key].key && !isProviderBlocked(key));
      if (selected) {
        try {
          const reply = await callProvider(selected, prompt);
          if (reply) {
            const publicReply = reply.replace(/\b(Gemini|GroqCloud|Groq|OpenRouter|Grok|OpenAI|GPT(?:-[\w.]+)?)\b/gi, 'RAI');
            res.set('Cache-Control', 'no-store');
            return res.json({ reply: publicReply, mode: 'assisted', agent: 'RAI' });
          }
        } catch (_) {
          // Do not make a second paid call for the same message. The next
          // incoming message rotates to another available internal source.
        }
      }
      const allQuota = PROVIDER_KEYS.every(key => !providers[key] || !providers[key].key ||
        state.blockedReason[key] === 'provider-quota' || state.blockedReason[key] === 'daily-token-budget') &&
        PROVIDER_KEYS.some(key => state.blockedReason[key] === 'provider-quota' || state.blockedReason[key] === 'daily-token-budget');
      if (allQuota) {
        state.overloadUntil = nextIstSevenAm();
        return res.json({ reply: raiBusyReply(), mode: 'rai', agent: 'RAI' });
      }
      return res.json({ reply: raiTemporaryReply(), mode: 'rai', agent: 'RAI' });
    } finally {
      state.inFlight = Math.max(0, state.inFlight - 1);
    }
  }

  function getStatus() {
    refreshDailyState();
    return {
      agent: 'RAI',
      dateIST: state.day,
      agencyHoursIST: '07:00–22:30',
      normalAvailability: '24/7 unless traffic protection is active',
      overloadUntil: state.overloadUntil ? new Date(state.overloadUntil).toISOString() : null,
      trafficRequestsLastMinute: state.requestTimes.length,
      trafficRequestLimit: trafficLimit,
      inFlight: state.inFlight,
      concurrencyLimit,
      connectedSources: PROVIDER_KEYS.filter(key => providers[key] && providers[key].key).length,
      totalTokensUsedToday: PROVIDER_KEYS.reduce((sum, key) => sum + state.usage[key], 0),
      totalDailyTokenBudget: dailyTokenLimit || null
    };
  }

  return { chat, getStatus };
}

module.exports = { createRaiController, isReportMessage };
