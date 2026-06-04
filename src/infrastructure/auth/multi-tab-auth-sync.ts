import type { AuthSyncMessage, AuthSyncPublisher, AuthSyncSubscriber } from "@/domain/auth/auth-sync";

const AUTH_SYNC_CHANNEL_NAME = "auth";

type BroadcastChannelConstructor = new (name: string) => {
  postMessage(message: AuthSyncMessage): void;
  close(): void;
  onmessage: ((event: MessageEvent<AuthSyncMessage>) => void) | null;
};

function getBroadcastChannelConstructor(): BroadcastChannelConstructor | null {
  const channel = globalThis.BroadcastChannel;

  if (typeof channel !== "function") {
    return null;
  }

  return channel as BroadcastChannelConstructor;
}

export function createBrowserAuthSyncPublisher(): AuthSyncPublisher {
  return {
    publish(message) {
      const BroadcastChannelImpl = getBroadcastChannelConstructor();

      if (!BroadcastChannelImpl) {
        return;
      }

      const channel = new BroadcastChannelImpl(AUTH_SYNC_CHANNEL_NAME);

      try {
        channel.postMessage(message);
      } finally {
        channel.close();
      }
    },
  };
}

export function subscribeToAuthSync(handler: AuthSyncSubscriber) {
  const BroadcastChannelImpl = getBroadcastChannelConstructor();

  if (!BroadcastChannelImpl) {
    return () => undefined;
  }

  const channel = new BroadcastChannelImpl(AUTH_SYNC_CHANNEL_NAME);

  channel.onmessage = (event) => {
    const message = event.data as AuthSyncMessage | null;

    if (message?.type !== "login" && message?.type !== "logout") {
      return;
    }

    handler(message);
  };

  return () => {
    channel.close();
  };
}
