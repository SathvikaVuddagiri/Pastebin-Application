
import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";
import { nowMs } from "@/lib/time";

export async function POST(req: Request) {
  const body = await req.json();

  if (!body.content || typeof body.content !== "string") {
    return Response.json({ error: "Invalid content" }, { status: 400 });
  }

  if (body.ttl_seconds && body.ttl_seconds < 1) {
    return Response.json({ error: "Invalid ttl" }, { status: 400 });
  }

  if (body.max_views && body.max_views < 1) {
    return Response.json({ error: "Invalid max_views" }, { status: 400 });
  }

  const id = nanoid();
  const createdAt = nowMs();

  const paste = {
    content: body.content,
    created_at: createdAt,
    expires_at: body.ttl_seconds
      ? createdAt + body.ttl_seconds * 1000
      : null,
    max_views: body.max_views ?? null,
    views: 0
  };

  await redis.set(`paste:${id}`, paste);

  return Response.json({
    id,
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/p/${id}`
  });
}
