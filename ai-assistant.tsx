"use client"

import type React from "react"

import { Send, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useRef, useEffect, useState } from "react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: number
}

const mockResponses: Record<string, string> = {
  scholarship:
    "There are 5 active scholarships available, ranging from $2,500 to $6,000. I recommend checking the Opportunities tab to find scholarships that match your profile. The First Generation Student Fund has a 100% match if you qualify!",
  deadline:
    "The next deadline is Community Service Award on Feb 28, 2025 (6 days away). After that, STEM Excellence Scholarship deadline is March 15, 2025. I recommend submitting applications at least 1 week before the deadline.",
  application:
    "To complete your application successfully, make sure to: 1) Upload all required documents (essays, transcripts, recommendations), 2) Write compelling essays that showcase your achievements, 3) Submit at least 1 week before the deadline, 4) Double-check for any spelling or grammar errors.",
  document:
    "Common required documents include essays, transcripts, letters of recommendation, and proof of eligibility. You can upload these directly in the Applications tab. Make sure all documents are in PDF format and clearly labeled.",
  eligibility:
    "Eligibility varies by scholarship. Most scholarships require a minimum GPA of 3.0-3.5, but some are open to all students. Check the eligibility criteria for each scholarship in the Opportunities tab to see which ones are the best fit for you.",
  default:
    "I'm here to help with your financial aid journey! You can ask me about available scholarships, application deadlines, required documents, or tips for writing winning essays. What would you like to know?",
}

const generateResponse = (input: string): string => {
  const lowerInput = input.toLowerCase()

  if (lowerInput.includes("scholarship") || lowerInput.includes("fund")) {
    return mockResponses.scholarship
  } else if (lowerInput.includes("deadline") || lowerInput.includes("when")) {
    return mockResponses.deadline
  } else if (lowerInput.includes("application") || lowerInput.includes("apply")) {
    return mockResponses.application
  } else if (lowerInput.includes("document") || lowerInput.includes("upload")) {
    return mockResponses.document
  } else if (lowerInput.includes("eligible") || lowerInput.includes("qualify")) {
    return mockResponses.eligibility
  }

  return mockResponses.default
}

export function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input,
      createdAt: Date.now(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Generate contextual response
    const assistantResponse = generateResponse(input)
    const assistantMessage: Message = {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content: assistantResponse,
      createdAt: Date.now(),
    }

    setMessages((prev) => [...prev, assistantMessage])
    setIsLoading(false)
  }

  return (
    <Card className="h-full flex flex-col bg-white">
      <div className="p-6 border-b border-border">
        <h2 className="text-2xl font-bold text-foreground">AI Financial Aid Assistant</h2>
        <p className="text-muted-foreground mt-1">Get personalized guidance on scholarships and financial aid</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-center">
            <div className="text-muted-foreground">
              <p className="text-lg font-semibold mb-2">Welcome to FinAid!</p>
              <p className="text-sm">Ask me anything about scholarships, financial aid, or your applications.</p>
            </div>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <span className="text-xs opacity-70 mt-1 block">
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted px-4 py-3 rounded-lg">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 border-t border-border">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me about scholarships, deadlines, or your applications..."
            className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
          />
          <Button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </Card>
  )
}

export default AIAssistant
