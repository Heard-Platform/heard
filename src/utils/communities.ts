import type { SubHeard } from "../types";
import { api } from "./api";

export const loadCommunities = async (): Promise<SubHeard[]> => {
  const response = await api.getSubHeards();
  if (!response.success || !response.data)
    throw new Error(response.error || "Failed to load communities");
  return response.data.subHeards;
};
