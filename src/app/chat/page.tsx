import { createClient } from "@/lib/supabase/server";
import { extractRelation } from "@/lib/utils";
import ChatInboxClient, { type InboxSessionItem } from "./ChatInboxClient";

export const dynamic = "force-dynamic";

export default async function ChatInboxPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let chatSessions: InboxSessionItem[] = [];
  let myProductIds: string[] = [];

  if (user) {
    // 1. หาห้องแชททั้งหมดที่เกี่ยวข้อง (สินค้าที่เราลงขาย + ห้องที่เราเคยทัก)
    const [{ data: myProducts }, { data: mySentMessages }] = await Promise.all([
      supabase.from("products_tb").select("productId").eq("userId", user.id),
      supabase
        .from("chat_messages_tb")
        .select("sessionId")
        .eq("senderId", user.id),
    ]);

    myProductIds = (myProducts || []).map((p) => p.productId);
    const sessionIdSet = new Set<string>(myProductIds);
    (mySentMessages || []).forEach((m) => sessionIdSet.add(m.sessionId));

    const allRelevantSessionIds = Array.from(sessionIdSet);

    if (allRelevantSessionIds.length > 0) {
      // 2. ดึงข้อความทั้งหมดในห้องที่เกี่ยวข้อง (ผู้ซื้อจะเห็นข้อความตอบกลับของผู้ขายด้วย)
      const [{ data: messages }, { data: products }] = await Promise.all([
        supabase
          .from("chat_messages_tb")
          .select("messageId, sessionId, senderId, messageText, createdAt, users_tb(userName)")
          .in("sessionId", allRelevantSessionIds)
          .order("createdAt", { ascending: false }),
        supabase
          .from("products_tb")
          .select("productId, productTitle, userId, users_tb(userName)")
          .in("productId", allRelevantSessionIds),
      ]);

      if (messages && messages.length > 0) {
        const grouped = new Map<string, typeof messages>();
        for (const msg of messages) {
          const arr = grouped.get(msg.sessionId) || [];
          arr.push(msg);
          grouped.set(msg.sessionId, arr);
        }

        chatSessions = Array.from(grouped.entries()).map(
          ([sessionId, sessionMsgs]) => {
            const latest = sessionMsgs[0];
            const product = products?.find((p) => p.productId === sessionId);

            let otherUser = "ไม่ทราบชื่อ";
            if (product) {
              const isSeller = product.userId === user.id;
              if (isSeller) {
                const buyerMsg = sessionMsgs.find(
                  (m) => m.senderId !== user.id
                );
                const buyerProfile = extractRelation(
                  buyerMsg?.users_tb as unknown as
                    | { userName?: string }
                    | { userName?: string }[]
                    | null
                );
                otherUser = buyerProfile?.userName
                  ? `${buyerProfile.userName} (ผู้ซื้อ)`
                  : "ผู้ซื้อ";
              } else {
                const sellerProfile = extractRelation(
                  product.users_tb as unknown as
                    | { userName?: string }
                    | { userName?: string }[]
                    | null
                );
                otherUser = sellerProfile?.userName
                  ? `${sellerProfile.userName} (ผู้ขาย)`
                  : "ผู้ขาย";
              }
            }

            return {
              sessionId,
              productTitle: product?.productTitle || "ไม่พบข้อมูลสินค้า",
              otherUser,
              lastMessage: latest.messageText,
              lastMessageAt: latest.createdAt,
              lastSenderId: latest.senderId,
              avatar: otherUser.charAt(0) || "?",
              unreadMessages: sessionMsgs.map((m) => ({
                senderId: m.senderId,
                createdAt: m.createdAt,
              })),
            };
          }
        );
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ข้อความของคุณ</h1>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          อัปเดตสด (Live)
        </span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {!user ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium">กรุณาเข้าสู่ระบบ</p>
            <p className="text-sm mt-1">เพื่อดูข้อความสนทนาของคุณ</p>
          </div>
        ) : (
          <ChatInboxClient
            currentUserId={user.id}
            initialSessions={chatSessions}
            myProductIds={myProductIds}
          />
        )}
      </div>
    </div>
  );
}
