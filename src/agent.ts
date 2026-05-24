/**
 * MiMoAgent - Core agent class for interacting with MiMo AI models
 */

import axios, { AxiosInstance } from 'axios';
import EventEmitter from 'eventemitter3';
import {
  MiMoConfig,
  Message,
  ChatResponse,
  ReasoningResponse,
  StreamChunk,
  ToolDefinition,
  ToolCall
} from './types';
import { CostTracker } from './cost-tracker';

export class MiMoAgent extends EventEmitter {
  private client: AxiosInstance;
  private config: Required<MiMoConfig>;
  private messages: Message[] = [];
  private tools: ToolDefinition[] = [];
  private costTracker: CostTracker;

  constructor(config: MiMoConfig) {
    super();
    
    this.config = {
      apiKey: config.apiKey,
      baseUrl: config.baseUrl || 'https://token-plan-sgp.xiaomimimo.com/v1',
      model: config.model || 'mimo-v2.5-pro',
      systemPrompt: config.systemPrompt || '',
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 4096,
      timeout: config.timeout ?? 60000
    };

    this.client = axios.create({
      baseURL: this.config.baseUrl,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: this.config.timeout
    });

    this.costTracker = new CostTracker();

    if (this.config.systemPrompt) {
      this.messages.push({
        role: 'system',
        content: this.config.systemPrompt
      });
    }
  }

  /**
   * Send a chat message and get a response
   */
  async chat(message: string): Promise<ChatResponse> {
    this.messages.push({ role: 'user', content: message });

    try {
      const response = await this.client.post('/chat/completions', {
        model: this.config.model,
        messages: this.messages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
        tools: this.tools.length > 0 ? this.tools : undefined
      });

      const data = response.data;
      const assistantMessage = data.choices[0].message;

      this.messages.push(assistantMessage);

      // Track costs
      this.costTracker.track({
        inputTokens: data.usage.prompt_tokens,
        outputTokens: data.usage.completion_tokens
      });

      const result: ChatResponse = {
        id: data.id,
        content: assistantMessage.content,
        model: data.model,
        usage: {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens
        },
        finishReason: data.choices[0].finish_reason
      };

      this.emit('response', result);
      return result;
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Send a message and get reasoning output (MiMo unique feature)
   */
  async reason(message: string): Promise<ReasoningResponse> {
    this.messages.push({ role: 'user', content: message });

    try {
      const response = await this.client.post('/chat/completions', {
        model: this.config.model,
        messages: this.messages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
        stream: false
      });

      const data = response.data;
      const assistantMessage = data.choices[0].message;

      this.messages.push(assistantMessage);

      // Track costs including reasoning tokens
      const reasoningTokens = data.usage.completion_tokens_details?.reasoning_tokens || 0;
      this.costTracker.track({
        inputTokens: data.usage.prompt_tokens,
        outputTokens: data.usage.completion_tokens,
        reasoningTokens
      });

      const result: ReasoningResponse = {
        id: data.id,
        content: assistantMessage.content,
        thoughtProcess: assistantMessage.reasoning_content || 'Reasoning not available',
        reasoningTokens,
        model: data.model,
        usage: {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens
        },
        finishReason: data.choices[0].finish_reason
      };

      this.emit('reasoning', result);
      return result;
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Stream response for real-time output
   */
  async *stream(message: string): AsyncGenerator<StreamChunk> {
    this.messages.push({ role: 'user', content: message });

    const response = await this.client.post('/chat/completions', {
      model: this.config.model,
      messages: this.messages,
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
      stream: true
    }, {
      responseType: 'stream'
    });

    let fullContent = '';

    for await (const chunk of response.data) {
      const lines = chunk.toString().split('\n').filter((line: string) => line.trim() !== '');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices[0]?.delta;

            if (delta?.content) {
              fullContent += delta.content;
              yield {
                id: parsed.id,
                delta: { content: delta.content }
              };
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }

    this.messages.push({ role: 'assistant', content: fullContent });
    this.emit('stream_complete', fullContent);
  }

  /**
   * Register a tool for function calling
   */
  registerTool(tool: ToolDefinition): void {
    this.tools.push(tool);
    this.emit('tool_registered', tool);
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.messages = [];
    if (this.config.systemPrompt) {
      this.messages.push({
        role: 'system',
        content: this.config.systemPrompt
      });
    }
    this.emit('history_cleared');
  }

  /**
   * Get conversation history
   */
  getHistory(): Message[] {
    return [...this.messages];
  }

  /**
   * Get cost tracker instance
   */
  getCostTracker(): CostTracker {
    return this.costTracker;
  }

  /**
   * Get current token count
   */
  getCurrentTokenCount(): number {
    return this.costTracker.getData().totalTokens;
  }
}
