
import { redis } from "@/lib/redis";
import { notFound } from "next/navigation";
import { nowMs } from "@/lib/time";

export default async function PastePage({ params }: any) {
  const key = `paste:${params.id}`;
  const paste = await redis.get<any>(key);
  if (!paste) notFound();

  const now = nowMs();

  if (
    (paste.expires_at && now >= paste.expires_at) ||
    (paste.max_views !== null && paste.views >= paste.max_views)
  ) {
    notFound();
  }

  await redis.hincrby(key, "views", 1);

  return (
    <pre style={{ whiteSpace: "pre-wrap" }}>
      {paste.content}
    </pre>
  );
}
