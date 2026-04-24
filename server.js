require('dotenv').config();

if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_api_key_here') {
  console.error('ERROR: ANTHROPIC_API_KEY is not set. Add it to .env or Replit Secrets.');
  process.exit(1);
}

const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.post('/api/generate-proposal', async (req, res) => {
  const { clientName, projectType, budgetRange, projectDescription, timeline } = req.body;

  if (!clientName || !projectType || !budgetRange || !projectDescription || !timeline) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const prompt = `You are a professional business consultant writing a polished client proposal. Generate a detailed, compelling proposal based on the following information:

Client Name: ${clientName}
Project Type: ${projectType}
Budget Range: ${budgetRange}
Timeline: ${timeline}
Project Description: ${projectDescription}

Write the proposal in clean Markdown with these exact sections. Use ## for section headers. Be specific, professional, and persuasive. Tailor the content to the project type and budget. For pricing, suggest a specific number within the given budget range.

## Executive Summary
A 2-3 sentence compelling overview of the project and what you'll deliver.

## Scope of Work
- 4-5 specific bullet points covering exactly what will be delivered
- Be concrete and technical where appropriate
- Each bullet should represent a distinct deliverable

## Timeline & Milestones
Break the ${timeline} timeline into 3-4 phases with specific deliverables for each phase. Format as: **Phase X (Week/Day range): Description**

## Investment
State a specific price within the ${budgetRange} range. Break it down into 2-3 line items. Include a brief note about what's included (revisions, support, etc.).

## Why Choose Us
3-4 bullet points highlighting expertise, process, and results. Be confident and specific.

## Next Steps
3 clear action items numbered 1-3 to move forward. Include signing, deposit, and kickoff call.

Keep the tone warm but professional. Write as if you are a top-tier agency addressing ${clientName} directly.`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: 'You are an expert business consultant and copywriter who creates compelling, professional client proposals that win deals.',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const proposalText = message.content[0].text;
    res.json({ proposal: proposalText, clientName, projectType });
  } catch (error) {
    console.error('Anthropic API error:', error);
    if (error.status === 401) {
      return res.status(500).json({ error: 'Invalid API key. Check your ANTHROPIC_API_KEY.' });
    }
    res.status(500).json({ error: 'Failed to generate proposal. Please try again.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ProposalAI running at http://0.0.0.0:${PORT}`);
});
