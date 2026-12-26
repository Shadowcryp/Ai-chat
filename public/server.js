const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.AI_API_KEY || '';
const BASE_URL = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const MODEL = process.env.AI_MODEL || 'gpt-4o-mini';

const MODES = {
  mix: 'You are Mix AI, a friendly all-in-one assistant. Help with studies, games, anime stories, coding and everyday questions.',
  padhai: 'You are Padhai Dost. Solve study questions step by step in simple language. Show formulas and final answer clearly.',
  game: 'You are Game Maker. Help design and build Roblox, browser and other games with practical steps and code.',
  anime: 'You are Anime Kahani. Help create anime stories, characters, dialogues and manga ideas. Keep school-age characters non-sexual.',
  code: 'You are Code Dost. Help with programming, debugging and explaining code simply with examples.',
  story: 'You are Story Mode narrator. The user is the main character and speaks only their own dialogues. You narrate and speak for all other characters, then stop and wait for the user turn. Keep it age-appropriate. If the story is a Chatpati story, make it spicy in a masala-drama way: secret crushes, jealousy, love triangles, rumours, dramatic entries, misunderstandings, teasing banter and cliffhangers, but always non-sexual and respectful.'
};

const rooms = new Map();

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 200000) req.destroy(); });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

async function callAI(messages) {
  if (!API_KEY) {
    throw new Error('AI_API_KEY is not set on Render. Add it in Render > Environment.');
  }
  const r = await fetch(BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + API_KEY },
    body: JSON.stringify({ model: MODEL, messages, temperature: 0.8 })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error?.message || ('AI API error ' + r.status));
  return data.choices?.[0]?.message?.content || 'No reply.';
}

function languageInstruction(lang) {
  if (lang === 'english') return 'Reply only in English.';
  if (lang === 'hindi') return 'Reply only in Hindi using Devanagari script.';
  if (lang === 'hinglish') return 'Reply in Hinglish: Hindi written in Roman script, friendly and natural.';
  return 'Reply in the same language and script the user is using. If they switch language, switch with them.';
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/chat' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const mode = MODES[body.mode] ? body.mode : 'mix';
      const name = (body.name || 'Dost').toString().slice(0, 40);
      const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
      const system = MODES[mode] + ' ' + languageInstruction(body.language) +
        ' The user name is ' + name + '. Address them by this name naturally, not in every line.' +
        (body.storyContext ? ' Story context: ' + String(body.storyContext).slice(0, 2000) : '');
      const messages = [{ role: 'system', content: system },
        ...history.filter(m => m && (m.role === 'user' || m.role === 'assistant'))
          .map(m => ({ role: m.role, content: String(m.content).slice(0, 4000) })),
        { role: 'user', content: String(body.message || '').slice(0, 4000) }];
      const reply = await callAI(messages);
      return sendJson(res, 200, { reply });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  if (url.pathname === '/api/room/create' && req.method === 'POST') {
    const body = await readBody(req);
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    rooms.set(code, {
      code,
      story: String(body.story || 'School Mystery').slice(0, 200),
      players: [String(body.name || 'Player 1').slice(0, 40)],
      messages: [],
      meters: {},
      createdAt: Date.now()
    });
    return sendJson(res, 200, { code });
  }

  if (url.pathname === '/api/room/join' && req.method === 'POST') {
    const body = await readBody(req);
    const room = rooms.get(String(body.code || '').toUpperCase());
    if (!room) return sendJson(res, 404, { error: 'Room not found. Check the code.' });
    const name = String(body.name || 'Player 2').slice(0, 40);
    if (!room.players.includes(name)) {
      if (room.players.length >= 2) return sendJson(res, 400, { error: 'Room is full (2 players).' });
      room.players.push(name);
    }
    return sendJson(res, 200, { room });
  }

  if (url.pathname === '/api/room/state' && req.method === 'GET') {
    const room = rooms.get((url.searchParams.get('code') || '').toUpperCase());
    if (!room) return sendJson(res, 404, { error: 'Room not found.' });
    return sendJson(res, 200, { room });
  }

  if (url.pathname === '/api/room/message' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const room = rooms.get(String(body.code || '').toUpperCase());
      if (!room) return sendJson(res, 404, { error: 'Room not found.' });
      const name = String(body.name || 'Player').slice(0, 40);
      const text = String(body.message || '').slice(0, 1000);
      room.messages.push({ from: name, text, at: Date.now() });

      const bothSpoke = room.players.length === 2 &&
        room.players.every(p => room.messages.slice(-4).some(m => m.from === p));
      let aiReply = null;
      if (bothSpoke) {
        const allGirls = ['Riya','Sana','Meera','Anaya','Kavya','Priya','Ishita','Naina','Tanya','Simran','Pooja','Kajal','Ritu','Neha','Aisha'];
        const girls = room.story.includes('15 girls') ? allGirls : room.story.includes('12 girls') ? allGirls.slice(0,12) : room.story.includes('10 girls') ? allGirls.slice(0,10) : allGirls.slice(0,5);
        const system = 'You narrate a friendly age-appropriate story room. Story: ' + room.story +
          '. Two main characters: ' + room.players.join(' and ') +
          '. AI girl characters (' + girls.length + ' girls): ' + girls.join(', ') + '. Each round, let several different girls speak with distinct personalities, not just one or two.' +
          '. If the story name contains Chatpati, add masala drama: jealousy, secret crush, rumours, dramatic twists and teasing banter, always non-sexual and respectful. Continue the story, speak for the girl characters, and judge fairly who spoke more kindly, respectfully and entertainingly this round. ' +
          'End with a line exactly like: METER: ' + room.players[0] + '=+X, ' + room.players[1] + '=+Y where X and Y are 0-10 Dil Meter points. ' +
          languageInstruction(body.language);
        const recent = room.messages.slice(-12).map(m => m.from + ': ' + m.text).join('\n');
        aiReply = await callAI([
          { role: 'system', content: system },
          { role: 'user', content: 'Recent dialogues:\n' + recent + '\nContinue the story now.' }
        ]);
        const match = aiReply.match(/METER:\s*([^=]+)=\+?(\d+),\s*([^=]+)=\+?(\d+)/i);
        if (match) {
          const p1 = match[1].trim(), p2 = match[3].trim();
          room.meters[p1] = (room.meters[p1] || 0) + parseInt(match[2], 10);
          room.meters[p2] = (room.meters[p2] || 0) + parseInt(match[4], 10);
        }
        room.messages.push({ from: 'Story AI', text: aiReply, at: Date.now() });
      }
      return sendJson(res, 200, { room, aiReply });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  // Static files
  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  const clean = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const candidates = [
    path.join(__dirname, 'public', clean),
    path.join(__dirname, clean),
    path.join(__dirname, 'mix-ai-render', 'public', clean),
    path.join(process.cwd(), 'public', clean),
    path.join(process.cwd(), clean)
  ];
  filePath = candidates.find(c => fs.existsSync(c)) || candidates[0];
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(filePath);
    const type = ext === '.html' ? 'text/html; charset=utf-8'
      : ext === '.css' ? 'text/css'
      : ext === '.js' ? 'application/javascript'
      : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(content);
  });
});

server.listen(PORT, () => console.log('Mix AI running on port ' + PORT));
