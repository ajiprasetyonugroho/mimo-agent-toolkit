/**
 * CostTracker - Track token usage and costs
 */

import { CostTrackerData } from './types';

export class CostTracker {
  private data: CostTrackerData = {
    totalTokens: 0,
    inputTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    requestCount: 0,
    estimatedCost: 0
  };

  // Pricing per 1M tokens (example rates, adjust based on actual MiMo pricing)
  private readonly pricing = {
    'mimo-v2.5-pro': { input: 2.0, output: 8.0 },
    'mimo-v2-omni': { input: 2.0, output: 8.0 },
    'mimo-v2.5-mini': { input: 0.5, output: 1.5 }
  };

  /**
   * Track token usage
   */
  track(usage: {
    inputTokens: number;
    outputTokens: number;
    reasoningTokens?: number;
  }): void {
    this.data.inputTokens += usage.inputTokens;
    this.data.outputTokens += usage.outputTokens;
    this.data.totalTokens += usage.inputTokens + usage.outputTokens;
    this.data.reasoningTokens += usage.reasoningTokens || 0;
    this.data.requestCount++;

    // Calculate cost (using pro model pricing as default)
    const pricing = this.pricing['mimo-v2.5-pro'];
    const cost = 
      (usage.inputTokens / 1_000_000) * pricing.input +
      (usage.outputTokens / 1_000_000) * pricing.output;
    
    this.data.estimatedCost += cost;
  }

  /**
   * Get current data
   */
  getData(): CostTrackerData {
    return { ...this.data };
  }

  /**
   * Get formatted report
   */
  getReport(): string {
    return `
=== MiMo Cost Tracker Report ===
Total Requests:    ${this.data.requestCount}
Total Tokens:      ${this.data.totalTokens.toLocaleString()}
  - Input:         ${this.data.inputTokens.toLocaleString()}
  - Output:        ${this.data.outputTokens.toLocaleString()}
  - Reasoning:     ${this.data.reasoningTokens.toLocaleString()}
Estimated Cost:    $${this.data.estimatedCost.toFixed(4)}
================================
    `.trim();
  }

  /**
   * Reset tracker
   */
  reset(): void {
    this.data = {
      totalTokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      reasoningTokens: 0,
      requestCount: 0,
      estimatedCost: 0
    };
  }

  /**
   * Export data as JSON
   */
  export(): string {
    return JSON.stringify(this.data, null, 2);
  }
}
