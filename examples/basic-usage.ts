/**
 * Basic Usage Example
 * Demonstrates core features of MiMo Agent Toolkit
 */

import { MiMoAgent, AgentOrchestrator } from '../src';

async function main() {
  console.log('🤖 MiMo Agent Toolkit - Basic Usage Example\n');

  // Initialize agent
  const agent = new MiMoAgent({
    apiKey: process.env.MIMO_API_KEY || 'your-api-key',
    model: 'mimo-v2.5-pro',
    systemPrompt: 'You are a helpful AI assistant specialized in technical explanations.'
  });

  try {
    // Example 1: Simple chat
    console.log('📝 Example 1: Simple Chat');
    console.log('Question: What is the difference between REST and GraphQL?');
    
    const response = await agent.chat('What is the difference between REST and GraphQL?');
    console.log('Response:', response.content.substring(0, 200) + '...\n');

    // Example 2: Reasoning (MiMo unique feature)
    console.log('🧠 Example 2: Reasoning with Visible Thought Process');
    
    const reasoningResponse = await agent.reason(
      'Solve: If a train travels 120 km in 2 hours, how long to travel 300 km at the same speed?'
    );
    
    console.log('Thought Process:', reasoningResponse.thoughtProcess);
    console.log('Answer:', reasoningResponse.content);
    console.log('Reasoning Tokens:', reasoningResponse.reasoningTokens, '\n');

    // Example 3: Cost tracking
    console.log('💰 Example 3: Cost Tracking');
    const tracker = agent.getCostTracker();
    console.log(tracker.getReport());

    // Example 4: Multi-agent orchestration
    console.log('\n🤝 Example 4: Multi-Agent Orchestration');
    
    const researcher = new MiMoAgent({
      apiKey: process.env.MIMO_API_KEY || 'your-api-key',
      model: 'mimo-v2.5-pro',
      systemPrompt: 'You are a research assistant. Provide concise, factual information.'
    });

    const writer = new MiMoAgent({
      apiKey: process.env.MIMO_API_KEY || 'your-api-key',
      model: 'mimo-v2.5-mini',
      systemPrompt: 'You are a content writer. Create engaging, readable content.'
    });

    const orchestrator = new AgentOrchestrator([researcher, writer]);
    
    const article = await orchestrator.researchThenWrite('The future of AI agents');
    console.log('Generated Article:', article.substring(0, 300) + '...\n');

    // Final cost report
    console.log('📊 Final Cost Report:');
    console.log(tracker.getReport());

  } catch (error) {
    console.error('Error:', error);
  }
}

main().catch(console.error);
