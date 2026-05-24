/**
 * Type definitions for MiMo Agent Toolkit
 */

export interface MiMoConfig {
  apiKey: string;
  baseUrl?: string;
  model?: 'mimo-v2.5-pro' | 'mimo-v2-omni' | 'mimo-v2.5-mini';
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

export interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  toolCallId?: string;
}

export interface ChatResponse {
  id: string;
  content: string;
  model: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason: string;
}

export interface ReasoningResponse extends ChatResponse {
  thoughtProcess: string;
  reasoningTokens: number;
}

export interface StreamChunk {
  id: string;
  delta: {
    content?: string;
    reasoning?: string;
    role?: string;
  };
  finishReason?: string;
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, {
        type: string;
        description: string;
        enum?: string[];
      }>;
      required: string[];
    };
  };
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface CostTrackerData {
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  requestCount: number;
  estimatedCost: number;
}

export interface AgentState {
  messages: Message[];
  tools: ToolDefinition[];
  contextWindow: number;
  currentTokens: number;
}
