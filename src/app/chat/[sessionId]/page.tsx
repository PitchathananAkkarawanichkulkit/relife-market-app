"use client";

import { useState, useEffect, useRef, use, useCallback } from "react";
import Link from "next/link";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import ReportButton from "@/app/products/[id]/ReportButton";
import {
  broadcastGlobalChatMessage,
  markSessionAsRead,
} from "@/lib/chat-unread";
import type { ChatMessage } from "@/types";

interface TypingPayload {
  userId: string;
  userName: string;
  isTyping: boolean;
}

export default function ChatRoomPage(props: {
  params: Promise<{ sessionId: string }>;
}) {
  const params = use(props.params);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserName, setCurrentUserName] = useState<string>("ผู้ใช้งาน");

  // State สำหรับ Header และ Live Status
  const [productTitle, setProductTitle] = useState("กำลังโหลด...");
  const [otherUserName, setOtherUserName] = useState("...");
  const [isSeller, setIsSeller] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  // State สำหรับสถานะ "กำลังพิมพ์..." ของอีกฝั่ง
  const [typingUserName, setTypingUserName] = useState<string | null>(null);

  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const roomChannelRef = useRef<RealtimeChannel | null>(null);
  const currentUserIdRef = useRef<string | null>(null);
  const currentUserNameRef = useRef<string>("ผู้ใช้งาน");
  const productTitleRef = useRef<string>("");

  // ตัวจับเวลาสำหรับส่ง/ล้างสถานะกำลังพิมพ์
  const stopTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remoteTypingClearRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastTypingSentAtRef = useRef<number>(0);
  const isLocallyTypingRef = useRef<boolean>(false);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUserName]);

  // ส่งสัญญาณสถานะการพิมพ์ไปยังอีกฝั่งผ่าน Supabase Realtime Broadcast
  const sendTypingSignal = useCallback((isTyping: boolean) => {
    const channel = roomChannelRef.current;
    const uid = currentUserIdRef.current;
    if (!channel || !uid) return;

    isLocallyTypingRef.current = isTyping;
    void channel.send({
      type: "broadcast",
      event: "typing",
      payload: {
        userId: uid,
        userName: currentUserNameRef.current,
        isTyping,
      } satisfies TypingPayload,
    });
  }, []);

  const appendMessageUnique = useCallback(
    (incoming: ChatMessage) => {
      setMessages((prev) =>
        prev.some((m) => m.messageId === incoming.messageId)
          ? prev
          : [...prev, incoming]
      );
      if (currentUserIdRef.current) {
        markSessionAsRead(
          currentUserIdRef.current,
          params.sessionId,
          incoming.createdAt
        );
      }
    },
    [params.sessionId]
  );

  useEffect(() => {
    const supabase = createClient();

    const fetchUserAndMessages = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setCurrentUserId(user.id);
        currentUserIdRef.current = user.id;

        const { data: myProfile } = await supabase
          .from("users_tb")
          .select("userName")
          .eq("userId", user.id)
          .maybeSingle();

        const resolvedName =
          myProfile?.userName ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "ผู้ใช้งาน";
        setCurrentUserName(resolvedName);
        currentUserNameRef.current = resolvedName;

        // มาร์กว่าอ่านห้องนี้แล้วทันทีเมื่อเปิดเข้ามา
        markSessionAsRead(user.id, params.sessionId);
      }

      const [{ data: msgData, error }, { data: productData }] =
        await Promise.all([
          supabase
            .from("chat_messages_tb")
            .select("*, users_tb(userName)")
            .eq("sessionId", params.sessionId)
            .order("createdAt", { ascending: true }),
          supabase
            .from("products_tb")
            .select("productTitle, userId, users_tb(userName)")
            .eq("productId", params.sessionId)
            .single(),
        ]);

      if (!error && msgData) {
        setMessages(msgData as ChatMessage[]);
        if (user && msgData.length > 0) {
          const latest = msgData[msgData.length - 1];
          markSessionAsRead(user.id, params.sessionId, latest.createdAt);
        }
      }

      if (productData) {
        setProductTitle(productData.productTitle);
        productTitleRef.current = productData.productTitle;
        if (user && productData.userId === user.id) {
          setIsSeller(true);
          const buyerMsg = (
            msgData as
              | (ChatMessage & { users_tb: { userName: string } | null })[]
              | null
          )?.find((m) => m.senderId !== user.id);
          setOtherUserName(
            buyerMsg?.users_tb?.userName
              ? `${buyerMsg.users_tb.userName} (ผู้ซื้อ)`
              : "ผู้ซื้อ"
          );
        } else {
          setIsSeller(false);
          const sellerUser = productData.users_tb as unknown as {
            userName?: string;
          } | null;
          setOtherUserName(
            sellerUser?.userName ? `${sellerUser.userName} (ผู้ขาย)` : "ผู้ขาย"
          );
        }
      } else {
        setProductTitle("ไม่พบข้อมูลสินค้า");
        setOtherUserName("ไม่ทราบชื่อ");
      }
    };

    void fetchUserAndMessages();

    // ตั้งค่า Supabase Realtime Channel (ทั้ง Postgres Changes + Broadcast + Typing Indicator)
    const roomChannel = supabase
      .channel(`chat_room_${params.sessionId}`, {
        config: {
          broadcast: { self: false },
        },
      })
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages_tb",
          filter: `sessionId=eq.${params.sessionId}`,
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          appendMessageUnique(newMessage);
          if (newMessage.senderId !== currentUserIdRef.current) {
            setTypingUserName(null);
          }
        }
      )
      .on("broadcast", { event: "new_message" }, ({ payload }) => {
        const newMessage = payload as ChatMessage;
        appendMessageUnique(newMessage);
        if (newMessage.senderId !== currentUserIdRef.current) {
          setTypingUserName(null);
        }
      })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        const data = payload as TypingPayload;
        if (!data || data.userId === currentUserIdRef.current) return;

        if (remoteTypingClearRef.current) {
          clearTimeout(remoteTypingClearRef.current);
          remoteTypingClearRef.current = null;
        }

        if (data.isTyping) {
          setTypingUserName(data.userName || "คู่สนทนา");
          // ล้างสถานะอัตโนมัติใน 3.5 วินาที เผื่ออีกฝั่งปิดหน้าเว็บกะทันหัน
          remoteTypingClearRef.current = setTimeout(() => {
            setTypingUserName(null);
          }, 3500);
        } else {
          setTypingUserName(null);
        }
      })
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    roomChannelRef.current = roomChannel;

    return () => {
      if (stopTypingTimerRef.current) clearTimeout(stopTypingTimerRef.current);
      if (remoteTypingClearRef.current)
        clearTimeout(remoteTypingClearRef.current);
      if (isLocallyTypingRef.current) {
        sendTypingSignal(false);
      }
      roomChannelRef.current = null;
      void supabase.removeChannel(roomChannel);
    };
  }, [params.sessionId, appendMessageUnique, sendTypingSignal]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputText(value);

    if (!currentUserId) return;

    if (!value.trim()) {
      if (stopTypingTimerRef.current) {
        clearTimeout(stopTypingTimerRef.current);
        stopTypingTimerRef.current = null;
      }
      if (isLocallyTypingRef.current) {
        sendTypingSignal(false);
      }
      return;
    }

    const now = Date.now();
    if (!isLocallyTypingRef.current || now - lastTypingSentAtRef.current > 1500) {
      lastTypingSentAtRef.current = now;
      sendTypingSignal(true);
    }

    if (stopTypingTimerRef.current) {
      clearTimeout(stopTypingTimerRef.current);
    }
    stopTypingTimerRef.current = setTimeout(() => {
      sendTypingSignal(false);
    }, 2500);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const messageText = inputText.trim();
    if (!messageText || !currentUserId || isSending) return;

    // หยุดสถานะกำลังพิมพ์ทันทีเมื่อกดส่ง
    if (stopTypingTimerRef.current) {
      clearTimeout(stopTypingTimerRef.current);
      stopTypingTimerRef.current = null;
    }
    if (isLocallyTypingRef.current) {
      sendTypingSignal(false);
    }

    setIsSending(true);
    setInputText("");

    const supabase = createClient();
    const { data, error } = await supabase
      .from("chat_messages_tb")
      .insert([
        {
          sessionId: params.sessionId,
          senderId: currentUserId,
          messageText,
        },
      ])
      .select("*")
      .single();

    setIsSending(false);

    if (error) {
      console.error("Error sending message:", error);
      setInputText(messageText);
      alert("ไม่สามารถส่งข้อความได้");
      return;
    }

    if (data) {
      const inserted = data as ChatMessage;
      appendMessageUnique(inserted);

      // Broadcast ให้ห้องแชทของอีกฝั่งขึ้นข้อความทันทีแบบ Live (ไม่ต้องรอรีเฟรช)
      if (roomChannelRef.current) {
        void roomChannelRef.current.send({
          type: "broadcast",
          event: "new_message",
          payload: inserted,
        });
      }

      // Broadcast แจ้งเตือนไปยัง Navbar และหน้า Inbox ของอีกฝั่งทันที
      void broadcastGlobalChatMessage(supabase, {
        messageId: inserted.messageId,
        sessionId: inserted.sessionId,
        senderId: inserted.senderId,
        senderName: currentUserName,
        productTitle: productTitleRef.current || productTitle,
        messageText: inserted.messageText,
        createdAt: inserted.createdAt,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[78vh] flex flex-col brutal-panel rounded-3xl overflow-hidden">
      {/* Chat Header */}
      <div className="bg-[#0057E7] text-white border-b-2 border-[#0f172a] px-4 py-3.5 sm:px-6 flex justify-between items-center gap-3 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/chat"
            className="w-9 h-9 rounded-full brutal-btn-sm brutal-btn-white text-[#0f172a] flex items-center justify-center shrink-0 font-extrabold"
            title="กลับไปกล่องข้อความ"
          >
            &larr;
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-white text-sm sm:text-base truncate">
                {otherUserName}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border-2 border-[#0f172a] shrink-0 ${
                  isConnected
                    ? "bg-[#FFB800] text-[#0f172a]"
                    : "bg-white text-[#475569]"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isConnected ? "bg-[#0f172a] animate-pulse" : "bg-[#64748b]"
                  }`}
                ></span>
                {isConnected ? "Live" : "เชื่อมต่อ..."}
              </span>
            </div>
            <p className="text-xs text-white/90 font-semibold truncate max-w-sm">
              {productTitle}
            </p>
          </div>
        </div>
        {!isSeller && (
          <ReportButton productId={params.sessionId} variant="compact" />
        )}
      </div>

      {/* Chat Messages Area */}
      <div className="grow p-4 sm:p-6 overflow-y-auto bg-[#f8fafc] space-y-3.5">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <span className="brutal-pill px-4 py-2 rounded-full text-xs font-bold text-[#475569]">
              เริ่มต้นส่งข้อความเพื่อพูดคุยกับคู่สนทนาได้เลย
            </span>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div
                key={msg.messageId}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl border-2 border-[#0f172a] wrap-break-word ${
                    isMe
                      ? "bg-[#0057E7] text-white shadow-[3px_3px_0_#0f172a] rounded-tr-sm"
                      : "bg-white text-[#0f172a] shadow-[3px_3px_0_#0f172a] rounded-tl-sm"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.messageText}
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-[#64748b] mt-1.5 mx-1.5">
                  {new Date(msg.createdAt).toLocaleTimeString("th-TH", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            );
          })
        )}

        {/* แสดงสถานะเมื่ออีกฝั่งกำลังพิมพ์ */}
        {typingUserName && (
          <div className="flex items-start">
            <div className="bg-[#fffbeb] border-2 border-[#0f172a] shadow-[2px_2px_0_#0f172a] text-[#0f172a] px-4 py-2 rounded-2xl rounded-tl-sm inline-flex items-center gap-2 text-xs font-extrabold">
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0057E7] animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFB800] animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#0f172a] animate-bounce"></span>
              </span>
              <span>{typingUserName} กำลังพิมพ์...</span>
            </div>
          </div>
        )}

        <div ref={endOfMessagesRef} />
      </div>

      {/* Chat Input Area */}
      <div className="bg-white p-3.5 sm:p-4 border-t-2 border-[#0f172a]">
        <form onSubmit={handleSendMessage} className="flex gap-2.5">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            onBlur={() => {
              if (isLocallyTypingRef.current) sendTypingSignal(false);
            }}
            placeholder="พิมพ์ข้อความ..."
            className="brutal-input grow px-4 py-2.5 rounded-full text-sm"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="brutal-btn-sm brutal-btn-yellow px-6 rounded-full flex items-center justify-center shrink-0 text-sm font-extrabold"
          >
            ส่ง
          </button>
        </form>
      </div>
    </div>
  );
}
