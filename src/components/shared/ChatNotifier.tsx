"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  CHAT_READ_EVENT,
  GLOBAL_CHAT_CHANNEL,
  dispatchIncomingChatEvent,
  getLastReadMap,
  playNotificationSound,
  type GlobalChatBroadcastPayload,
} from "@/lib/chat-unread";

interface ChatNotifierProps {
  userId: string;
}

interface IncomingToast {
  id: string;
  sessionId: string;
  senderName: string;
  productTitle: string;
  messageText: string;
}

export default function ChatNotifier({ userId }: ChatNotifierProps) {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<IncomingToast[]>([]);

  // เก็บ sessionId ที่เกี่ยวข้องกับผู้ใช้ (สินค้าของฉัน + ห้องที่เคยทัก)
  const watchedSessionsRef = useRef<Set<string>>(new Set());
  const seenMessageIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: IncomingToast) => {
      setToasts((prev) => {
        const filtered = prev.filter((t) => t.id !== toast.id);
        return [toast, ...filtered].slice(0, 3);
      });
      setTimeout(() => {
        dismissToast(toast.id);
      }, 6000);
    },
    [dismissToast]
  );

  // คำนวณจำนวนข้อความยังไม่อ่านทั้งหมดจากฐานข้อมูลเทียบกับ localStorage
  const refreshUnreadCount = useCallback(async () => {
    try {
      const supabase = createClient();
      const [{ data: myProducts }, { data: mySentMsgs }] = await Promise.all([
        supabase
          .from("products_tb")
          .select("productId")
          .eq("userId", userId),
        supabase
          .from("chat_messages_tb")
          .select("sessionId")
          .eq("senderId", userId),
      ]);

      const sessionSet = new Set<string>();
      (myProducts || []).forEach((p) => sessionSet.add(p.productId));
      (mySentMsgs || []).forEach((m) => sessionSet.add(m.sessionId));
      watchedSessionsRef.current = sessionSet;

      const sessionIds = Array.from(sessionSet);
      if (sessionIds.length === 0) {
        setUnreadCount(0);
        return;
      }

      const { data: recentMsgs } = await supabase
        .from("chat_messages_tb")
        .select("messageId, sessionId, senderId, createdAt")
        .in("sessionId", sessionIds)
        .neq("senderId", userId)
        .order("createdAt", { ascending: false })
        .limit(100);

      const lastReadMap = getLastReadMap(userId);
      let total = 0;

      for (const msg of recentMsgs || []) {
        const lastRead = lastReadMap[msg.sessionId];
        if (
          !lastRead ||
          new Date(msg.createdAt).getTime() > new Date(lastRead).getTime()
        ) {
          total += 1;
        }
      }

      setUnreadCount(total);
    } catch (err) {
      console.error("Failed to refresh chat unread count:", err);
    }
  }, [userId]);

  // จัดการเมื่อมีข้อความใหม่เข้ามาแบบ Real-time
  const handleIncomingMessage = useCallback(
    async (incoming: GlobalChatBroadcastPayload) => {
      if (!incoming.messageId) return;
      if (seenMessageIdsRef.current.has(incoming.messageId)) return;
      seenMessageIdsRef.current.add(incoming.messageId);

      // กระจาย event ภายในเบราว์เซอร์ให้หน้า Inbox (/chat) อัปเดตสดด้วย
      dispatchIncomingChatEvent(incoming);

      if (incoming.senderId === userId) return;

      // ตรวจสอบว่าห้องแชทนี้เกี่ยวข้องกับผู้ใช้หรือไม่
      let isRelevant = watchedSessionsRef.current.has(incoming.sessionId);
      let productTitle = incoming.productTitle || "";
      let senderName = incoming.senderName || "";

      const supabase = createClient();

      if (!isRelevant || !productTitle) {
        const { data: product } = await supabase
          .from("products_tb")
          .select("productTitle, userId")
          .eq("productId", incoming.sessionId)
          .maybeSingle();

        if (product) {
          if (!productTitle) productTitle = product.productTitle;
          if (product.userId === userId) {
            isRelevant = true;
            watchedSessionsRef.current.add(incoming.sessionId);
          }
        }
      }

      if (!isRelevant) return;

      // หากกำลังเปิดห้องแชทนี้อยู่แล้ว ไม่ต้องเด้งแจ้งเตือน
      const isViewingThisRoom =
        pathnameRef.current === `/chat/${incoming.sessionId}`;
      if (isViewingThisRoom) return;

      if (!senderName) {
        const { data: sender } = await supabase
          .from("users_tb")
          .select("userName")
          .eq("userId", incoming.senderId)
          .maybeSingle();
        senderName = sender?.userName || "มีคนทักแชทมา";
      }

      setUnreadCount((prev) => prev + 1);
      playNotificationSound();
      showToast({
        id: incoming.messageId,
        sessionId: incoming.sessionId,
        senderName,
        productTitle: productTitle || "ข้อความใหม่",
        messageText: incoming.messageText,
      });
    },
    [userId, showToast]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshUnreadCount();

    const handleReadEvent = () => {
      void refreshUnreadCount();
    };
    window.addEventListener(CHAT_READ_EVENT, handleReadEvent);

    const supabase = createClient();

    // 1. ฟังผ่าน Broadcast (เร็วทันทีและไม่ขึ้นกับ RLS ของ Realtime)
    const broadcastChannel = supabase
      .channel(GLOBAL_CHAT_CHANNEL)
      .on("broadcast", { event: "incoming_message" }, ({ payload }) => {
        const msg = payload as GlobalChatBroadcastPayload;
        void handleIncomingMessage(msg);
      })
      .subscribe();

    // 2. ฟังผ่าน Postgres Changes (สำรองกรณีอีกฝั่งส่งข้อความจากแหล่งอื่น)
    const dbChannel = supabase
      .channel(`user_chat_notify_${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages_tb",
        },
        (payload) => {
          const row = payload.new as {
            messageId: string;
            sessionId: string;
            senderId: string;
            messageText: string;
            createdAt: string;
          };
          void handleIncomingMessage(row);
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener(CHAT_READ_EVENT, handleReadEvent);
      void supabase.removeChannel(broadcastChannel);
      void supabase.removeChannel(dbChannel);
    };
  }, [userId, refreshUnreadCount, handleIncomingMessage]);

  return (
    <>
      <Link
        href="/chat"
        className="relative px-2.5 py-1.5 rounded-full text-[#334155] hover:text-[#0f172a] transition-colors inline-flex items-center gap-1.5 font-semibold"
      >
        <span>ข้อความ</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-extrabold text-white bg-[#ef4444] border-2 border-[#0f172a] rounded-full shadow-[1.5px_1.5px_0_#0f172a]">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Link>

      {/* กล่องแจ้งเตือน Toast สไตล์ Neo-Brutalist มุมขวาล่าง */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-60 flex flex-col gap-3 w-80 max-w-[calc(100vw-2rem)]">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="brutal-card rounded-2xl p-4 flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-[#FFB800] border-2 border-[#0f172a] text-[#0f172a] text-sm font-extrabold flex items-center justify-center shrink-0">
                {toast.senderName.charAt(0).toUpperCase()}
              </div>
              <Link
                href={`/chat/${toast.sessionId}`}
                onClick={() => dismissToast(toast.id)}
                className="grow min-w-0"
              >
                <p className="text-xs font-extrabold text-[#0f172a] truncate">
                  {toast.senderName} ทักแชทมา
                </p>
                <p className="text-[11px] text-[#0057E7] font-bold truncate">
                  {toast.productTitle}
                </p>
                <p className="text-xs text-[#475569] line-clamp-2 mt-1 font-normal">
                  {toast.messageText}
                </p>
              </Link>
              <button
                type="button"
                aria-label="ปิดการแจ้งเตือน"
                onClick={() => dismissToast(toast.id)}
                className="w-7 h-7 rounded-full brutal-btn-sm brutal-btn-white text-[#0f172a] flex items-center justify-center shrink-0"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
