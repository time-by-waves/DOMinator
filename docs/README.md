> **Historical, June 2025.** Written before the project split into a Chrome branch and this Firefox branch. This branch is now frozen as a "before" example. See the [README](../README.md) for what is here, and `main` for the live project.

# Firefox DOM Manipulation Extension Prompts

This repository contains prompts for creating a Firefox browser extension focused on DOM manipulation and element control. The prompts are designed for use with Anthropic's Claude AI models.

## Available Prompts

This repository contains two versions of the prompt:

1. **[Optimized Prompt](./docs/prompts/firefox-extension-prompt.md)** (~760 tokens)
   - Streamlined for regular use
   - Maintains all core requirements in a concise format
   - Ideal for iterative development and most interactions

2. **[Full Detailed Prompt](./docs/prompts/firefox-extension-prompt-full.md)** (~1800 tokens)
   - Comprehensive with detailed explanations
   - Includes examples and additional context
   - Best for initial exploration or when detailed guidance is needed

## How to Use These Prompts

1. Choose the appropriate prompt version based on your current needs
2. Copy the entire prompt content (excluding the frontmatter)
3. Paste into the Anthropic Console or API call
4. For API usage, include the prompt in the "content" field of your request

## Prompt Optimization

The optimized prompt was created to reduce token usage while preserving the core requirements. It:
- Uses concise language
- Combines related sections
- Removes redundant information
- Streamlines formatting

## Development Phases

The extension development is organized into four phases:

1. **Core Selection & Basic Manipulation** - Element selection, basic controls
2. **Enhanced Controls & UX** - Expanded functionality, improved user experience
3. **Advanced Features** - Event management, smart assistance
4. **Power Tools** - Developer mode, persistence features

Each phase builds upon the previous one, allowing for iterative development and user feedback.

## Contributing

Feel free to optimize these prompts further or adapt them for specific needs. When contributing:
- Update the version number and date in the frontmatter
- Include token count estimates
- Test the prompt before submitting

## License

[Your chosen license]