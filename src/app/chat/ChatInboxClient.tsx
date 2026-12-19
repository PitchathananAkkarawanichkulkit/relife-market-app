"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  CHAT_INCOMING_EVENT,
  CHAT_READ_EVENT,
  getLastReadMap,
  type GlobalChatBroadcastPayload,
} from "@/lib/chat-unread";

export interface InboxSessionItem {
  sessionId: string;
  productTitle: string;
  otherUser: string;
  lastMessage: string;
  lastMessageAt: string;
  lastSenderId: string;
  avatar: string;
  unreadMessages: Array<{ senderId: string; createdAt: string }>;
}

interface ChatInboxClientProps {
  currentUserId: string;
  initialSessions: InboxSessionItem[];
  myProductIds: string[];
}

function formatChatTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatInboxClient({
  currentUserId,
  initialSessions,
  myProductIds,
}: ChatInboxClientProps) {
  const [sessions, setSessions] = useState<InboxSessionItem[]>(initialSessions);
  const [unreadBySession, setUnreadBySession] = useState<Record<string, number>>(
    {}
  );

  const myProductIdSetRef = useRef<Set<string>>(new Set(myProductIds));
  const seenMessageIdsRef = useRef<Set<string>>(new Set());

  // คำนวณ unread ต่อห้องจาก localStorage
  const computeUnreadCounts = useCallback(
    (list: InboxSessionItem[]) => {
      const lastReadMap = getLastReadMap(currentUserId);
      const next: Record<string, number> = {};

      for (const session of list) {
        const lastRead = lastReadMap[session.sessionId];
        const lastReadMs = lastRead ? new Date(lastRead).getTime() : 0;
        const count = session.unreadMessages.filter(
          (m) =>
            m.senderId !== currentUserId &&
            new Date(m.createdAt).getTime() > lastReadMs
        ).length;
        next[session.sessionId] = count;
      }

      setUnreadBySession(next);
    },
    [currentUserId]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    computeUnreadCounts(sessions);
  }, [sessions, computeUnreadCounts]);

  useEffect(() => {
    const onRead = () => {
      computeUnreadCounts(sessions);
    };
    window.addEventListener(CHAT_READ_EVENT, onRead);
    return () => window.removeEventListener(CHAT_READ_EVENT, onRead);
  }, [sessions, computeUnreadCounts]);

  // อัปเดตกล่องข้อความสดเมื่อมีข้อความใหม่เข้ามา
  const applyLiveMessage = useCallback(
    async (msg: {
      messageId: string;
      sessionId: string;
      senderId: string;
      messageText: string;
      createdAt: string;
      senderName?: string;
      productTitle?: string;
    }) => {
      if (!msg.messageId || seenMessageIdsRef.current.has(msg.messageId)) return;
      seenMessageIdsRef.current.add(msg.messageId);

      // ตรวจสอบว่าเป็นห้องที่มีอยู่ในรายการ หรือเป็นสินค้าของเรา
      const isMyProduct = myProductIdSetRef.current.has(msg.sessionId);
      const isMe = msg.senderId === currentUserId;

      setSessions((prev) => {
        const existingIndex = prev.findIndex(
          (s) => s.sessionId === msg.sessionId
        );
        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          const updated: InboxSessionItem = {
            ...existing,
            lastMessage: msg.messageText,
            lastMessageAt: msg.createdAt,
            lastSenderId: msg.senderId,
            unreadMessages: [
              ...existing.unreadMessages,
              { senderId: msg.senderId, createdAt: msg.createdAt },
            ],
          };
          const rest = prev.filter((_, idx) => idx !== existingIndex);
          return [updated, ...rest];
        }
        return prev;
      });

      // หากเป็นห้องแชทใหม่ที่ยังไม่เคยมีในลิสต์ ให้ดึงข้อมูลสินค้ามาเพิ่มทันที
      const supabase = createClient();
      const { data: product } = await supabase
        .from("products_tb")
        .select("productId, productTitle, userId, users_tb(userName)")
        .eq("productId", msg.sessionId)
        .maybeSingle();

      if (!product) return;
      const belongsToMe =
        isMe || isMyProduct || product.userId === currentUserId;
      if (!belongsToMe) return;

      if (product.userId === currentUserId) {
        myProductIdSetRef.current.add(product.productId);
      }

      let otherUser = msg.senderName || "";
      if (product.userId === currentUserId) {
        if (!otherUser && !isMe) {
          const { data: sender } = await supabase
            .from("users_tb")
            .select("userName")
            .eq("userId", msg.senderId)
            .maybeSingle();
          otherUser = sender?.userName
            ? `${sender.userName} (ผู้ซื้อ)`
            : "ผู้ซื้อ";
        } else if (otherUser) {
          otherUser = `${otherUser} (ผู้ซื้อ)`;
        } else {
          otherUser = "ผู้ซื้อ";
        }
      } else {
        const sellerObj = product.users_tb as unknown as {
          userName?: string;
        } | null;
        otherUser = sellerObj?.userName
          ? `${sellerObj.userName} (ผู้ขาย)`
          : "ผู้ขาย";
      }

      setSessions((prev) => {
        if (prev.some((s) => s.sessionId === msg.sessionId)) return prev;
        const newSession: InboxSessionItem = {
          sessionId: msg.sessionId,
          productTitle: msg.productTitle || product.productTitle,
          otherUser,
          lastMessage: msg.messageText,
          lastMessageAt: msg.createdAt,
          lastSenderId: msg.senderId,
          avatar: otherUser.charAt(0) || "?",
          unreadMessages: [
            { senderId: msg.senderId, createdAt: msg.createdAt },
          ],
        };
        return [newSession, ...prev];
      });
    },
    [currentUserId]
  );

  // รับข้อความสดจาก ChatNotifier (ไม่สร้าง channel ซ้ำซ้อน)
  useEffect(() => {
    const onIncoming = (event: Event) => {
      const custom = event as CustomEvent<GlobalChatBroadcastPayload>;
      if (custom.detail) {
        void applyLiveMessage(custom.detail);
      }
    };

    window.addEventListener(CHAT_INCOMING_EVENT, onIncoming);
    return () => {
      window.removeEventListener(CHAT_INCOMING_EVENT, onIncoming);
    };
  }, [applyLiveMessage]);

  if (sessions.length === 0) {
    return (
      <div className="p-12 text-center text-[#475569]">
        <p className="text-base font-extrabold text-[#0f172a]">ยังไม่มีข้อความ</p>
        <p className="text-sm mt-1">
          เริ่มค้นหาสินค้าและทักแชทผู้ขายได้เลย
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y-2 divide-[#f1f5f9]">
      {sessions.map((chat) => {
        const unread = unreadBySession[chat.sessionId] || 0;
        return (
          <li
            key={chat.sessionId}
            className={`transition-colors ${
              unread > 0
                ? "bg-[#fffbeb] hover:bg-[#fef3c7]"
                : "hover:bg-[#f8fafc]"
            }`}
          >
            <Link
              href={`/chat/${chat.sessionId}`}
              className="flex items-center p-4 sm:px-6 sm:py-4 gap-4"
            >
              <div className="w-11 h-11 shrink-0 bg-[#FFB800] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] text-[#0f172a] rounded-full flex items-center justify-center text-sm font-extrabold">
                {chat.avatar}
              </div>

              <div className="grow min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0f172a] truncate">
                    {chat.otherUser}
                  </h2>
                  <span className="text-xs text-[#64748b] font-semibold whitespace-nowrap ml-2">
                    {formatChatTime(chat.lastMessageAt)}
                  </span>
                </div>
                <p className="text-xs text-[#0057E7] font-bold truncate mb-0.5">
                  {chat.productTitle}
                </p>
                <p
                  className={`text-sm truncate ${
                    unread > 0
                      ? "text-[#0f172a] font-bold"
                      : "text-[#475569]"
                  }`}
                >
                  {chat.lastSenderId === currentUserId ? "คุณ: " : ""}
                  {chat.lastMessage}
                </p>
              </div>

              {unread > 0 && (
                <div className="min-w-6 h-6 px-2 shrink-0 bg-[#ef4444] text-white border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] rounded-full flex items-center justify-center text-xs font-extrabold">
                  {unread > 99 ? "99+" : unread}
                </div>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
