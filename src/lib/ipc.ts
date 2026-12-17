import { invoke } from "@tauri-apps/api/core";

import type { SpineStats } from "../types/system";

export async function getEventCount(): Promise<SpineStats> {
  return invoke<SpineStats>("get_event_count");
}

export async function recordSystemPing(source = "manual"): Promise<SpineStats> {
  return invoke<SpineStats>("record_system_ping", { source });
}
