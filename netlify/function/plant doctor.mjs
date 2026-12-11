export default async (req) => {
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'content-type': 'application/json' } });
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) return new Response(JSON.stringify({ error: 'AI is not configured yet. Add GOOGLE_API_KEY in Netlify environment variables and redeploy.' }), { status: 503, headers: { 'content-type': 'application/json' } });
  try {
    const body = await req.json();
    if (!body.image || !body.mimeType || !['image/jpeg','image/png','image/webp'].includes(body.mimeType)) return new Response(JSON.stringify({ error: 'Upload a JPG, PNG or WebP plant photo.' }), { status: 400, headers: { 'content-type': 'application/json' } });
    if (body.image.length > 7_000_000) return new Response(JSON.stringify({ error: 'The photo is too large. Choose a smaller image.' }), { status: 413, headers: { 'content-type': 'application/json' } });
    const plant = body.plant ? `${body.plant.name || ''} ${body.plant.species || ''}`.trim() : 'not specified';
    const prompt = `You are a careful plant-health assistant. Assess the attached real plant photo. Plant: ${plant}. User-observed symptoms: ${String(body.symptoms || 'not provided').slice(0,1000)}.\n\nLook only for visible evidence. Do not claim certainty from a photo. If the image is not a plant, is blurry, too distant, or does not show enough detail, return issue "Unable to assess photo", confidence "low", and ask for a clearer close-up. Distinguish likely disease, pest, nutrient issue, watering stress, and physical damage where possible. Do not invent lab confirmation. Give safe, practical first steps and avoid recommending hazardous chemical mixtures. Return ONLY valid JSON with this exact structure: {"healthy":false,"issue":"short likely issue","confidence":"low|medium|high","summary":"plain-language explanation","causes":["..."],"treatment":["..."],"prevention":["..."],"see_expert":false}. Use low confidence if several causes look similar. Mention that diagnosis is preliminary.`;
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: body.mimeType, data: body.image } }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } })
    });
    const data = await upstream.json();
    if (!upstream.ok) return new Response(JSON.stringify({ error: data.error?.message || 'The AI provider rejected the request. Check your Google API key and Gemini API access.' }), { status: upstream.status === 429 ? 429 : 502, headers: { 'content-type': 'application/json' } });
    const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    let result;
    try { result = JSON.parse(raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()); }
    catch { return new Response(JSON.stringify({ error: 'The AI returned an unreadable result. Please try another clear photo.' }), { status: 502, headers: { 'content-type': 'application/json' } }); }
    return new Response(JSON.stringify({ result }), { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Could not process this image. Please try again.' }), { status: 400, headers: { 'content-type': 'application/json' } });
  }
};
