type ProtectedAsset = {
  data: Uint8Array;
  contentType: string;
};

export function createProtectedAssetUrl(asset: ProtectedAsset) {
  const chunk = asset.data.buffer.slice(
    asset.data.byteOffset,
    asset.data.byteOffset + asset.data.byteLength,
  ) as ArrayBuffer;
  return URL.createObjectURL(new Blob([chunk], { type: asset.contentType }));
}

export function revokeProtectedAssetUrl(url: string | null) {
  if (url?.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}
