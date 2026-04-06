import { HttpAgent } from "@icp-sdk/core/agent";
import { useEffect, useState } from "react";
import { loadConfig } from "../config";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { StorageClient } from "../utils/StorageClient";

async function getStorageClient(identity?: any): Promise<StorageClient> {
  const config = await loadConfig();
  const agent = new HttpAgent({
    host: config.backend_host,
    identity,
  });
  if (config.backend_host?.includes("localhost")) {
    await agent.fetchRootKey().catch(() => {});
  }
  return new StorageClient(
    config.bucket_name,
    config.storage_gateway_url,
    config.backend_canister_id,
    config.project_id,
    agent,
  );
}

export function useImageUrl(
  imageKey: string | undefined | null,
): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const { identity } = useInternetIdentity();

  useEffect(() => {
    if (!imageKey) {
      setUrl(null);
      return;
    }
    let cancelled = false;

    getStorageClient(identity)
      .then((client) => {
        const SENTINEL = "!caf!";
        const hash = imageKey.startsWith(SENTINEL)
          ? imageKey.substring(SENTINEL.length)
          : imageKey;
        return client.getDirectURL(hash);
      })
      .then((resolvedUrl) => {
        if (!cancelled) setUrl(resolvedUrl);
      })
      .catch(() => {
        if (!cancelled) setUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [imageKey, identity]);

  return url;
}

export async function uploadImageFile(
  file: File,
  identity?: any,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const client = await getStorageClient(identity);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { hash } = await client.putFile(bytes, onProgress);
  return `!caf!${hash}`;
}
