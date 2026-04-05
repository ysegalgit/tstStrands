import { Agent, tool } from '@strands-agents/sdk'
import { OpenAIModel } from '@strands-agents/sdk/models/openai'
import z from 'zod'

const letterCounter = tool({
  name: 'letter_counter',
  description: "Count occurrences of a specific letter in a word. Performs case-insensitive matching.",
  inputSchema: z.object({
    word: z.string().describe('The input word to search in'),
    letter: z.string().describe('The specific letter to count'),
  }).refine((data) => data.letter.length === 1, {
    message: "The 'letter' parameter must be a single character",
  }),
  callback: (input) => {
    const { word, letter } = input
    const lowerWord = word.toLowerCase()
    const lowerLetter = letter.toLowerCase()

    let count = 0
    for (const char of lowerWord) {
      if (char === lowerLetter) count++
    }
    return `The letter '${letter}' appears ${count} time(s) in '${word}'`
  },
})

const model = new OpenAIModel({
  api: 'chat',
  apiKey: process.env.OPENAI_API_KEY,
  modelId: 'gpt-4o',
})

const agent = new Agent({ model, tools: [letterCounter] })
const message = `Tell me how many letter R's are in the word "strawberry" 🍓`
const result = await agent.invoke(message)
console.log(result.lastMessage)
