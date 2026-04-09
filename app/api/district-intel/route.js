import OpenAI from 'openai';

const RESPONSE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'districtName',
    'location',
    'enrollment',
    'enrollmentSource',
    'executiveSummary',
    'signals',
    'bestAngles',
    'keyIntel',
    'contacts',
    'sources',
  ],
  properties: {
    districtName: { type: 'string' },
    location: { type: 'string' },
    enrollment: { anyOf: [{ type: 'integer' }, { type: 'null' }] },
    enrollmentSource: { type: 'string' },
    executiveSummary: { type: 'string' },
    signals: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 8 },
    bestAngles: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 6 },
    keyIntel: {
      type: 'array',
      minItems: 1,
      maxItems: 8,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'detail'],
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
        },
      },
    },
    contacts: {
      type: 'array',
      minItems: 1,
      maxItems: 5,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'title', 'rationale', 'emailSequence'],
        properties: {
          name: { type: 'string' },
          title: { type: 'string' },
          rationale: { type: 'string' },
          emailSequence: {
            type: 'array',
            minItems: 3,
            maxItems: 3,
            items: { type: 'string' },
          },
        },
      },
    },
    sources: {
      type: 'array',
      minItems: 2,
      maxItems: 12,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'url', 'publisher', 'date', 'note'],
        properties: {
          title: { type: 'string' },
          url: { type: 'string' },
          publisher: { type: 'string' },
          date: { type: 'string' },
          note: { type: 'string' },
        },
      },
    },
  },
};

function buildPrompt({ district, solution }) {
  return `You are a district intelligence analyst. Build source-grounded outreach intelligence for:

District input: ${district}
Solution input: ${solution}

Requirements:
1) Use web research and prioritize official district websites, district strategic plans, board agenda/packet documents, state report card pages, and reputable local news.
2) Never guess enrollment. If no official enrollment figure is found, set enrollment to null and explain in enrollmentSource.
3) Output factual, concise, source-based analysis directly tied to the district.
4) Contacts should be likely district roles or named leaders if publicly documented; include rationale for each.
5) Generate a practical 3-email sequence for each contact, tailored to the district context.
6) Populate sources with URLs used to justify the analysis.
7) If a fact is uncertain, explicitly qualify it in executiveSummary or note fields.
8) Return JSON only.`;
}

export async function POST(req) {
  try {
    const { district, solution } = await req.json();

    if (!district?.trim() || !solution?.trim()) {
      return Response.json(
        { error: 'Both district and solution are required.' },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: 'OPENAI_API_KEY is missing on the server.' },
        { status: 500 },
      );
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const response = await client.responses.create({
      model: 'gpt-4.1-mini',
      tools: [{ type: 'web_search_preview' }],
      input: buildPrompt({ district, solution }),
      text: {
        format: {
          type: 'json_schema',
          name: 'district_intel_response',
          schema: RESPONSE_SCHEMA,
          strict: true,
        },
      },
      temperature: 0.2,
    });

    const raw = response.output_text;
    const parsed = JSON.parse(raw);

    return Response.json(parsed, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown failure generating district intel.';

    return Response.json(
      {
        error: 'Live intel request failed.',
        detail: message,
      },
      { status: 502 },
    );
  }
}
