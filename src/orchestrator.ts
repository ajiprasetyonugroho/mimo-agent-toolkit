/**
 * AgentOrchestrator - Coordinate multiple AI agents
 */

import { MiMoAgent } from './agent';
import { Message } from './types';

export interface OrchestratorConfig {
  maxConcurrent?: number;
  timeout?: number;
  retryAttempts?: number;
}

export interface WorkflowStep {
  agent: string;
  task: string;
  dependsOn?: string[];
}

export interface WorkflowResult {
  stepId: string;
  agent: string;
  result: string;
  tokens: number;
}

export class AgentOrchestrator {
  private agents: Map<string, MiMoAgent> = new Map();
  private config: Required<OrchestratorConfig>;

  constructor(agents: MiMoAgent[], config: OrchestratorConfig = {}) {
    agents.forEach((agent, index) => {
      this.agents.set(`agent_${index}`, agent);
    });

    this.config = {
      maxConcurrent: config.maxConcurrent ?? 3,
      timeout: config.timeout ?? 60000,
      retryAttempts: config.retryAttempts ?? 2
    };
  }

  /**
   * Add an agent to the orchestrator
   */
  addAgent(name: string, agent: MiMoAgent): void {
    this.agents.set(name, agent);
  }

  /**
   * Execute a parallel task across multiple agents
   */
  async parallelExecute(tasks: Map<string, string>): Promise<Map<string, string>> {
    const results = new Map<string, string>();
    const promises: Promise<void>[] = [];

    for (const [agentName, task] of tasks) {
      const agent = this.agents.get(agentName);
      if (!agent) {
        throw new Error(`Agent ${agentName} not found`);
      }

      promises.push(
        agent.chat(task).then(response => {
          results.set(agentName, response.content);
        })
      );
    }

    await Promise.all(promises);
    return results;
  }

  /**
   * Execute a sequential workflow
   */
  async executeWorkflow(steps: WorkflowStep[]): Promise<WorkflowResult[]> {
    const results: WorkflowResult[] = [];
    const completedSteps = new Set<string>();

    for (const step of steps) {
      // Wait for dependencies
      if (step.dependsOn) {
        for (const dep of step.dependsOn) {
          while (!completedSteps.has(dep)) {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        }
      }

      const agent = this.agents.get(step.agent);
      if (!agent) {
        throw new Error(`Agent ${step.agent} not found`);
      }

      // Build context from previous steps
      const previousResults = results
        .filter(r => step.dependsOn?.includes(r.stepId))
        .map(r => `Result from ${r.agent}: ${r.result}`)
        .join('\n\n');

      const fullTask = previousResults
        ? `Context:\n${previousResults}\n\nTask: ${step.task}`
        : step.task;

      const response = await agent.chat(fullTask);

      const result: WorkflowResult = {
        stepId: step.agent,
        agent: step.agent,
        result: response.content,
        tokens: response.usage.totalTokens
      };

      results.push(result);
      completedSteps.add(step.agent);
    }

    return results;
  }

  /**
   * Research and write workflow
   */
  async researchThenWrite(topic: string): Promise<string> {
    const researcher = this.agents.get('agent_0');
    const writer = this.agents.get('agent_1');

    if (!researcher || !writer) {
      throw new Error('Researcher and writer agents required');
    }

    // Step 1: Research
    const researchResult = await researcher.chat(
      `Research and provide key points about: ${topic}`
    );

    // Step 2: Write article
    const articleResult = await writer.chat(
      `Write a comprehensive article about ${topic} using these research points:\n\n${researchResult.content}`
    );

    return articleResult.content;
  }

  /**
   * Get total tokens used across all agents
   */
  getTotalTokens(): number {
    let total = 0;
    for (const agent of this.agents.values()) {
      total += agent.getCurrentTokenCount();
    }
    return total;
  }

  /**
   * Get all agent names
   */
  getAgentNames(): string[] {
    return Array.from(this.agents.keys());
  }
}
