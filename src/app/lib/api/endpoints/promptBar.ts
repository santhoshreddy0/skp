// import { apiClient } from "../client"; // needed when uncommenting legacy implementation below

export interface PromptBarResponse {
  system_command: string;
  feedback_message: string;
}

/**
 * Legacy client for GET /prompt-bar/careerpathing — disabled (backend router + UI use local parity).
 * Original implementation kept below inside `getPromptBarResponse` as comments.
 */
export const promptBarAPI = {
  async getPromptBarResponse(
    userInput: string,
    progressionType?: "vertical" | "lateral" | "alternate",
  ): Promise<PromptBarResponse> {
    /*
    const params = new URLSearchParams({
      user_input: userInput,
    });

    if (progressionType) {
      params.append("progression_type", progressionType);
    }

    const { data } = await apiClient.get<PromptBarResponse>(
      `/prompt-bar/careerpathing?${params.toString()}`,
    );

    return data;
    */
    void userInput;
    void progressionType;
    throw new Error(
      "promptBarAPI.getPromptBarResponse is disabled; prompt-flow uses local generateSystemInstructions.",
    );
  },
};
