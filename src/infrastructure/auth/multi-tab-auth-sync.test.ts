import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthSyncMessage } from "@/domain/auth/auth-sync";
import { createBrowserAuthSyncPublisher, subscribeToAuthSync } from "./multi-tab-auth-sync";

class FakeBroadcastChannel {
  static instances: FakeBroadcastChannel[] = [];

  onmessage: ((event: MessageEvent<AuthSyncMessage>) => void) | null = null;
  closed = false;
  postedMessages: AuthSyncMessage[] = [];

  constructor(public name: string) {
    FakeBroadcastChannel.instances.push(this);
  }

  postMessage(message: AuthSyncMessage) {
    this.postedMessages.push(message);
  }

  close() {
    this.closed = true;
  }

  emit(message: AuthSyncMessage) {
    this.onmessage?.({ data: message } as MessageEvent<AuthSyncMessage>);
  }
}

describe("multi-tab auth sync", () => {
  const originalBroadcastChannel = globalThis.BroadcastChannel;

  beforeEach(() => {
    FakeBroadcastChannel.instances = [];
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.BroadcastChannel = originalBroadcastChannel;
  });

  it("publishes auth messages through BroadcastChannel", () => {
    globalThis.BroadcastChannel = FakeBroadcastChannel as unknown as typeof BroadcastChannel;

    const publisher = createBrowserAuthSyncPublisher();
    publisher.publish({ type: "logout" });

    expect(FakeBroadcastChannel.instances).toHaveLength(1);
    expect(FakeBroadcastChannel.instances[0]?.name).toBe("auth");
    expect(FakeBroadcastChannel.instances[0]?.postedMessages).toEqual([{ type: "logout" }]);
    expect(FakeBroadcastChannel.instances[0]?.closed).toBe(true);
  });

  it("subscribes and forwards auth messages", () => {
    globalThis.BroadcastChannel = FakeBroadcastChannel as unknown as typeof BroadcastChannel;
    const handler = vi.fn();

    const unsubscribe = subscribeToAuthSync(handler);
    const channel = FakeBroadcastChannel.instances[0];

    expect(channel?.name).toBe("auth");
    channel?.emit({ type: "login" });
    channel?.emit({ type: "logout" });

    expect(handler).toHaveBeenCalledTimes(2);
    expect(handler).toHaveBeenNthCalledWith(1, { type: "login" });
    expect(handler).toHaveBeenNthCalledWith(2, { type: "logout" });

    unsubscribe();
    expect(channel?.closed).toBe(true);
  });

  it("falls back silently when BroadcastChannel is unavailable", () => {
    vi.stubGlobal("BroadcastChannel", undefined);

    const publisher = createBrowserAuthSyncPublisher();
    const handler = vi.fn();
    const unsubscribe = subscribeToAuthSync(handler);

    expect(() => publisher.publish({ type: "logout" })).not.toThrow();
    expect(unsubscribe).not.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });
});
