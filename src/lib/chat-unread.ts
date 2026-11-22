"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

export const CHAT_READ_EVENT = "relife-chat-read";
export const CHAT_INCOMING_EVENT = "relife-chat-incoming";
export const GLOBAL_CHAT_CHANNEL = "relife_chat_global";

export interface GlobalChatBroadcastPayload {
  messageId: string;
  sessionId: string;
  senderId: string;
  senderName?: string;
  productTitle?: string;
  messageText: string;
  createdAt: string;
}

function getStorageKey(userId: string): string {
  return `relife_chat_last_read_${userId}`;
}

export function getLastReadMap(userId: string): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function markSessionAsRead(
  userId: string,
  sessionId: string,
  timestamp?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const map = getLastReadMap(userId);
    const nextTime = timestamp || new Date().toISOString();
    const prevTime = map[sessionId];
    if (
      !prevTime ||
      new Date(nextTime).getTime() >= new Date(prevTime).getTime()
    ) {
      map[sessionId] = nextTime;
      window.localStorage.setItem(getStorageKey(userId), JSON.stringify(map));
    }
    window.dispatchEvent(
      new CustomEvent(CHAT_READ_EVENT, { detail: { sessionId, userId } })
    );
  } catch {
    // ข้ามหากเบราว์เซอร์ปิดการเข้าถึง localStorage
  }
}

export function dispatchIncomingChatEvent(
  payload: GlobalChatBroadcastPayload
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<GlobalChatBroadcastPayload>(CHAT_INCOMING_EVENT, {
      detail: payload,
    })
  );
}

/**
 * ส่งสัญญาณ Broadcast แจ้งเตือนข้อความใหม่ผ่าน Global Channel
 * โดยใช้ channel เดิมของ ChatNotifier หากมีอยู่แล้ว (ไม่ลบ channel ทิ้ง)
 */
export async function broadcastGlobalChatMessage(
  supabase: SupabaseClient,
  payload: GlobalChatBroadcastPayload
): Promise<void> {
  const existing = supabase
    .getChannels()
    .find((ch) => ch.topic === `realtime:${GLOBAL_CHAT_CHANNEL}`);

  if (existing) {
    await existing.send({
      type: "broadcast",
      event: "incoming_message",
      payload,
    });
    return;
  }

  const channel = supabase.channel(GLOBAL_CHAT_CHANNEL);
  await new Promise<void>((resolve) => {
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        resolve();
      }
    });
  });

  await channel.send({
    type: "broadcast",
    event: "incoming_message",
    payload,
  });
}

/**
 * เสียงแจ้งเตือนเบาๆ ด้วย Web Audio API (ไม่พึ่งไฟล์เสียงภายนอก)
 */
export function playNotificationSound(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);

    osc.onended = () => {
      void ctx.close();
    };
  } catch {
    // เบราว์เซอร์บางตัวอาจบล็อกเสียงหากผู้ใช้ยังไม่ได้คลิกหน้าจอ
  }
}
