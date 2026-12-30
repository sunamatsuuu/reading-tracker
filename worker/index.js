// 読書トラッカー用 AI要約プロキシ(Cloudflare Workers)
//
// 役割: ブラウザから書名・著者を受け取り、Anthropic API(Claude)を
// Web検索ツール付きで呼び出し、あらすじ・目次・評判の傾向をJSONで返す。
// APIキーはこのWorkerの環境変数(secret)にのみ保存され、ブラウザには渡らない。

const ALLOWED_ORIGIN = "https://sunamatsuuu.github.io";
const ANTHROPIC_VERSION = "2023-06-01";

function corsHeaders(origin) {
  const allow = origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch (e) {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "method_not_allowed" }), {
        status: 405,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return new Response(JSON.stringify({ error: "invalid_json" }), {
        status: 400,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    const title = String(body.title || "").slice(0, 200);
    const author = String(body.author || "").slice(0, 200);
    const publisher = String(body.publisher || "").slice(0, 200);
    const isbn = String(body.isbn || "").slice(0, 32);

    if (!title && !author) {
      return new Response(JSON.stringify({ error: "missing_title_or_author" }), {
        status: 400,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    if (!env.ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "server_not_configured" }), {
        status: 500,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    const model = env.ANTHROPIC_MODEL || "claude-sonnet-4-5-20250929";

    const prompt = `以下の書籍についてWeb検索し、日本語で整理してください。
書名: ${title || "不明"}
著者: ${author || "不明"}
出版社: ${publisher || "不明"}
ISBN: ${isbn || "不明"}

次のJSON形式のみで回答してください(説明文や前置き、コードブロック以外の文章は不要):
{"overview":["あらすじ・概要の要点(3〜5個)"],"toc":["目次や章立てがわかる場合のみ主要項目。わからなければ空配列"],"reception":["読者の評価・レビューの傾向(3〜5個)"],"sources":[{"url":"参照したURL","title":"ページタイトル"}]}`;

    const payload = {
      model,
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
      tools: [{ type: "web_search_20250305", name: "web_search" }],
    };

    let resp;
    try {
      resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": ANTHROPIC_VERSION,
        },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: "upstream_unreachable" }), {
        status: 502,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return new Response(
        JSON.stringify({ error: "anthropic_error", status: resp.status, detail: errText.slice(0, 500) }),
        { status: 502, headers: { ...headers, "Content-Type": "application/json" } }
      );
    }

    const data = await resp.json();
    const textBlocks = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    const sources = [];
    for (const block of data.content || []) {
      if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
        for (const r of block.content) {
          if (r.url) sources.push({ url: r.url, title: r.title || r.url });
        }
      }
    }

    const parsed = extractJson(textBlocks);
    if (!parsed) {
      return new Response(JSON.stringify({ error: "parse_failed", raw: textBlocks.slice(0, 1000) }), {
        status: 502,
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }
    if ((!parsed.sources || parsed.sources.length === 0) && sources.length) {
      parsed.sources = sources.slice(0, 8);
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...headers, "Content-Type": "application/json" },
    });
  },
};
