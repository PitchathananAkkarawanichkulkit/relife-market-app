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
        className="relative text-slate-600 hover:text-indigo-600 transition-colors group inline-flex items-center gap-1.5"
      >
        <span>ข้อความ</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold text-white bg-red-500 rounded-full shadow-sm animate-pulse">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full"></span>
      </Link>

      {/* กล่องแจ้งเตือน Toast มุมขวาล่างเมื่อมีคนทักแชทมา */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-60 flex flex-col gap-3 w-80 max-w-[calc(100vw-2rem)]">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="bg-white border border-indigo-100 rounded-2xl shadow-[0_12px_40px_rgba(79,70,229,0.18)] p-4 flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center shrink-0">
                💬
              </div>
              <Link
                href={`/chat/${toast.sessionId}`}
                onClick={() => dismissToast(toast.id)}
                className="grow min-w-0"
              >
                <p className="text-xs font-semibold text-indigo-600 truncate">
                  {toast.senderName} ทักแชทมา
                </p>
                <p className="text-xs text-slate-400 truncate">
                  สินค้า: {toast.productTitle}
                </p>
                <p className="text-sm text-slate-800 font-medium line-clamp-2 mt-1">
                  {toast.messageText}
                </p>
              </Link>
              <button
                type="button"
                aria-label="ปิดการแจ้งเตือน"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 p-1 shrink-0"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
