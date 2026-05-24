# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-24

### Added
- Initial release
- Core `MiMoAgent` class for chat and reasoning
- Multi-agent orchestration with `AgentOrchestrator`
- Cost tracking with `CostTracker`
- Support for all MiMo models (v2.5-pro, v2-omni, v2.5-mini)
- Streaming response support
- Tool/function calling support
- TypeScript type definitions
- Basic usage examples
- Comprehensive documentation

### Features
- **Visible Reasoning**: Leverage MiMo's unique ability to show AI thought process
- **Multi-Agent Workflows**: Coordinate multiple agents for complex tasks
- **Cost Tracking**: Monitor token usage and estimated costs
- **Streaming**: Real-time token streaming for responsive UIs
- **OpenAI Compatible**: Easy migration from OpenAI SDK

### Supported Models
| Model | Context | Best For |
|-------|---------|----------|
| mimo-v2.5-pro | 128K | Complex reasoning |
| mimo-v2-omni | 128K | Multimodal |
| mimo-v2.5-mini | 32K | Fast tasks |

[1.0.0]: https://github.com/ajisadega/mimo-agent-toolkit/releases/tag/v1.0.0
