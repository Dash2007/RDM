export async function GET() {
  const hasApiKey = Boolean(process.env.OPENAI_API_KEY);

  return Response.json(
    {
      status: hasApiKey ? 'ok' : 'missing_key',
      openaiKeyConfigured: hasApiKey,
      timestamp: new Date().toISOString(),
    },
    { status: hasApiKey ? 200 : 503 },
  );
}
