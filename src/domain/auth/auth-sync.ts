export type AuthSyncMessage =
  | {
      type: "login";
    }
  | {
      type: "logout";
    };

export type AuthSyncSubscriber = (message: AuthSyncMessage) => void;

export interface AuthSyncPublisher {
  publish(message: AuthSyncMessage): void;
}
