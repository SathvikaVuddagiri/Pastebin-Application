
import { redis } from "@/lib/redis";
import { nowMs } from "@/lib/time";

export async function GET(req: Request, { params }: any) {
  const key = `paste:${params.id}`;
  const paste = await redis.get<any>(key);

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const now = nowMs(req);

  if (paste.expires_at && now >= paste.expires_at) {
    return Response.json({ error: "Expired" }, { status: 404 });
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return Response.json({ error: "View limit exceeded" }, { status: 404 });
  }

  await redis.hincrby(key, "views", 1);
  paste.views += 1;

  return Response.json({
    content: paste.content,
    remaining_views:
      paste.max_views !== null
        ? Math.max(0, paste.max_views - paste.views)
        : null,
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null
  });
}
