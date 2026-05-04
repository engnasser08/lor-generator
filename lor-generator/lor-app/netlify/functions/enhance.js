const https = require('https');

exports.handler = async function(event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'API key not configured. Please add ANTHROPIC_API_KEY in Netlify environment variables.' }) };
  }

  let payload;
  try { payload = JSON.parse(event.body); }
  catch { return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) }; }

  const { letter, options } = payload;
  if (!letter || !options || !options.length) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing letter or options' }) };
  }

  const prompt = `You are an expert academic writing editor specialising in letters of recommendation for university applications.

Please rewrite the following letter to: ${options.join('; ')}.

Rules:
- Keep ALL the same facts, names, and specific details
- Preserve the same paragraph structure and order  
- Keep the greeting (To Whom It May Concern) and sign-off (Sincerely) unchanged
- Return ONLY the improved letter text, no explanation before or after

LETTER:
${letter}`;

  const reqBody = JSON.stringify({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }]
  });

  return new Promise((resolve) => {
    const options_req = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(reqBody)
      }
    };

    const req = https.request(options_req, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.content && parsed.content[0]) {
            resolve({ statusCode: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ result: parsed.content[0].text }) });
          } else {
            resolve({ statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: parsed.error?.message || 'API error' }) });
          }
        } catch(e) {
          resolve({ statusCode: 500, body: JSON.stringify({ error: 'Failed to parse API response' }) });
        }
      });
    });

    req.on('error', err => resolve({ statusCode: 500, body: JSON.stringify({ error: err.message }) }));
    req.write(reqBody);
    req.end();
  });
};
