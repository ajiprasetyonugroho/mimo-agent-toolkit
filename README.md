# MiMo Agent Toolkit 🤖

[![MiMo AI](https://img.shields.io/badge/Powered%20by-MiMo%20AI-blue)](https://mimo.xiaomi.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub stars](https://img.shields.io/github/stars/ajisadega/mimo-agent-toolkit.svg?style=social)](https://github.com/ajisadega/mimo-agent-toolkit)

> A comprehensive toolkit for building AI-powered agents using Xiaomi MiMo models.

## 🌟 Features

- **Multi-Agent Orchestration** - Coordinate multiple AI agents for complex tasks
- **Chain-of-Thought Reasoning** - Leverage MiMo's visible reasoning capabilities
- **Streaming Responses** - Real-time token streaming for responsive UIs
- **Tool Calling** - Function calling support for agent actions
- **Context Management** - Smart context window optimization
- **Cost Tracking** - Monitor token usage and costs in real-time

## 🚀 Quick Start

### Installation

```bash
npm install mimo-agent-toolkit
```

### Basic Usage

```typescript
import { MiMoAgent } from 'mimo-agent-toolkit';

const agent = new MiMoAgent({
  apiKey: process.env.MIMO_API_KEY,
  model: 'mimo-v2.5-pro',
});

// Simple chat
const response = await agent.chat('Explain quantum computing');

// With visible reasoning (MiMo unique feature)
const reasoning = await agent.reason('Solve this problem step by step');
console.log(reasoning.thoughtProcess); // See AI's thinking!
```

## 🤝 Multi-Agent Example

```typescript
import { AgentOrchestrator, MiMoAgent } from 'mimo-agent-toolkit';

const researcher = new MiMoAgent({
  model: 'mimo-v2.5-pro',
  systemPrompt: 'You are a research assistant...'
});

const writer = new MiMoAgent({
  model: 'mimo-v2.5-mini',
  systemPrompt: 'You are a content writer...'
});

const orchestrator = new AgentOrchestrator([researcher, writer]);

// Research and write workflow
const article = await orchestrator.execute({
  task: 'Write an article about AI agents',
  workflow: 'research-then-write'
});
```

## 📊 Cost Tracking

```typescript
const tracker = agent.getCostTracker();

console.log({
  totalTokens: tracker.totalTokens,
  inputTokens: tracker.inputTokens,
  outputTokens: tracker.outputTokens,
  estimatedCost: tracker.estimatedCost
});
```

## 🛠️ Supported Models

| Model | Context Window | Best For |
|-------|----------------|----------|
| `mimo-v2.5-pro` | 128K | Complex reasoning, analysis |
| `mimo-v2-omni` | 128K | Multimodal (text + image) |
| `mimo-v2.5-mini` | 32K | Fast, lightweight tasks |

## 📚 Documentation

- [API Reference](./docs/api.md)
- [Examples](./examples/)
- [Changelog](./CHANGELOG.md)

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) for details.

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

## 🙏 Acknowledgments

- Xiaomi MiMo Team for the amazing AI models
- OpenAI for the compatible API format
- The open-source community

---

**Built with ❤️ using MiMo AI**

Made by [ajisadega](https://github.com/ajisadega)
