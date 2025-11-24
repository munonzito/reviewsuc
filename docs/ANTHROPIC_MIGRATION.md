# Migration from OpenAI to Anthropic/Claude

This document describes the migration from Azure OpenAI to Azure Anthropic (Claude) for the AI tutor chat feature.

## Date: 2025-11-24

## Summary

The application's AI tutor chat has been migrated from Azure OpenAI (GPT-4) to Azure Anthropic (Claude). This migration maintains the same functionality while leveraging Claude's capabilities through Azure's Anthropic service.

## Changes Made

### 1. Dependencies (`package.json`)

**Removed:**
- `openai: ^5.11.0`

**Added:**
- `@anthropic-ai/foundry-sdk: latest`

### 2. Chat API Endpoint (`server/api/chat/index.post.ts`)

**Key Changes:**

- **Import Statement:**
  ```typescript
  // Before
  import { AzureOpenAI } from 'openai'
  
  // After
  import AnthropicFoundry from '@anthropic-ai/foundry-sdk'
  ```

- **Client Initialization:**
  ```typescript
  // Before
  const openai = new AzureOpenAI({
    apiKey: config.azureOpenaiApiKey,
    endpoint: config.azureOpenaiEndpoint,
    apiVersion: config.azureOpenaiApiVersion,
    deployment: config.azureOpenaiDeployment
  })
  
  // After
  const anthropic = new AnthropicFoundry({
    apiKey: config.azureAnthropicApiKey,
    baseURL: config.azureAnthropicEndpoint,
    apiVersion: config.azureAnthropicApiVersion
  })
  ```

- **Messages Format:**
  ```typescript
  // Before: System message included in messages array
  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
    { role: 'user', content: message }
  ]
  
  // After: System message is separate parameter
  const messages = [
    ...conversationHistory,
    { role: 'user', content: message }
  ]
  ```

- **API Call:**
  ```typescript
  // Before
  const completion = await openai.chat.completions.create({
    model: config.azureOpenaiDeployment,
    messages: messages,
    temperature: 0.7,
    max_tokens: 500
  })
  const assistantMessage = completion.choices[0].message.content
  
  // After
  const completion = await anthropic.messages.create({
    model: config.azureAnthropicDeployment,
    system: systemPrompt,
    messages: messages,
    max_tokens: 1024,
    temperature: 0.7
  })
  const assistantMessage = completion.content[0].type === 'text' 
    ? completion.content[0].text 
    : 'Lo siento, no pude generar una respuesta.'
  ```

### 3. Environment Variables (`.env.example`)

**Removed:**
```env
AZURE_OPENAI_API_KEY=your-azure-openai-key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT=gpt-4-chat
AZURE_OPENAI_API_VERSION=2024-02-15-preview
```

**Added:**
```env
AZURE_ANTHROPIC_API_KEY=your-azure-anthropic-key
AZURE_ANTHROPIC_ENDPOINT=https://ai-munonzito2444ai511580593109.services.ai.azure.com/anthropic/
AZURE_ANTHROPIC_DEPLOYMENT=claude-haiku-4-5
AZURE_ANTHROPIC_API_VERSION=2023-06-01
```

### 4. Runtime Configuration (`nuxt.config.ts`)

**Updated runtime config keys:**
```typescript
// Before
azureOpenaiApiKey: process.env.AZURE_OPENAI_API_KEY
azureOpenaiEndpoint: process.env.AZURE_OPENAI_ENDPOINT
azureOpenaiDeployment: process.env.AZURE_OPENAI_DEPLOYMENT
azureOpenaiApiVersion: process.env.AZURE_OPENAI_API_VERSION

// After
azureAnthropicApiKey: process.env.AZURE_ANTHROPIC_API_KEY
azureAnthropicEndpoint: process.env.AZURE_ANTHROPIC_ENDPOINT
azureAnthropicDeployment: process.env.AZURE_ANTHROPIC_DEPLOYMENT
azureAnthropicApiVersion: process.env.AZURE_ANTHROPIC_API_VERSION
```

## Setup Instructions

### 1. Update Your Local `.env` File

Copy the new environment variables from `.env.example` and update them with your actual Azure Anthropic credentials:

```env
AZURE_ANTHROPIC_API_KEY=<your-actual-api-key>
AZURE_ANTHROPIC_ENDPOINT=https://ai-munonzito2444ai511580593109.services.ai.azure.com/anthropic/
AZURE_ANTHROPIC_DEPLOYMENT=claude-haiku-4-5
AZURE_ANTHROPIC_API_VERSION=2023-06-01
```

### 2. Obtain Azure Anthropic Credentials

1. Deploy the Claude model in Azure AI Foundry
2. Copy the endpoint URL and API key
3. Note the deployment/model name (e.g., `claude-haiku-4-5`)

### 3. Test the Migration

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to the chat page
3. Send a test message to verify the chat is working with Claude

## Key Differences: OpenAI vs Anthropic

| Feature | OpenAI | Anthropic |
|---------|--------|-----------|
| System Message | Included in messages array | Separate `system` parameter |
| Response Format | `choices[0].message.content` | `content[0].text` |
| Response Type | String | Array of content blocks |
| Max Tokens | 500 (was) | 1024 (now) |
| Model Name | gpt-4-chat | claude-haiku-4-5 |

## Benefits of Claude

1. **Strong reasoning capabilities** - Excellent for educational contexts
2. **Lower latency** - Faster response times with Claude Haiku
3. **Cost-effective** - Claude Haiku offers good performance at lower cost
4. **Better instruction following** - Improved adherence to system prompts

## Rollback Plan

If you need to rollback to OpenAI:

1. Restore the `openai` package in `package.json`
2. Revert changes in `server/api/chat/index.post.ts`
3. Update environment variables back to OpenAI configuration
4. Run `npm install`

## Testing Checklist

- [ ] Chat interface loads without errors
- [ ] Messages are sent successfully
- [ ] Claude responds appropriately to course-related questions
- [ ] Conversation history is maintained
- [ ] Error handling works correctly
- [ ] System prompt is being followed (Chilean Spanish, informal tone)

## Notes

- The system prompt remains unchanged - Claude will follow the same instructions as GPT-4
- Conversation storage in Firestore remains unchanged
- Frontend components require no changes
- The migration is transparent to end users

## Support

If you encounter any issues with the migration, check:
1. Environment variables are correctly set
2. Azure Anthropic service is properly deployed
3. API key has necessary permissions
4. Endpoint URL includes the `/anthropic/` path
