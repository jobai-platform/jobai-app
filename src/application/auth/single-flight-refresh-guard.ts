export class SingleFlightRefreshGuard {
  private pendingRefresh: Promise<string> | null = null;

  refresh(doRefresh: () => Promise<string>): Promise<string> {
    if (!this.pendingRefresh) {
      this.pendingRefresh = doRefresh().finally(() => {
        this.pendingRefresh = null;
      });
    }

    return this.pendingRefresh;
  }
}
