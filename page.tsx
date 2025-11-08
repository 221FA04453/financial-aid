"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Calendar, BookOpen, FileText, MessageSquare } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import AIAssistant from "@/components/ai-assistant"

interface Scholarship {
  id: string
  name: string
  amount: number
  deadline: string
  eligibility: string[]
  matchPercentage: number
  description: string
  requirements: string[]
}

interface Application {
  id: string
  scholarshipId: string
  scholarshipName: string
  status: "draft" | "submitted" | "accepted" | "rejected" | "pending"
  submittedDate?: string
  deadline: string
  notes: string
}

interface Document {
  id: string
  applicationId: string
  name: string
  type: "essay" | "transcript" | "recommendation" | "other"
  uploadedDate: string
  fileName: string
}

const scholarships: Scholarship[] = [
  {
    id: "1",
    name: "STEM Excellence Scholarship",
    amount: 5000,
    deadline: "2025-03-15",
    eligibility: ["GPA 3.5+", "STEM Major", "US Citizen"],
    matchPercentage: 95,
    description: "For students pursuing degrees in Science, Technology, Engineering, or Mathematics.",
    requirements: ["Essay (500 words)", "Transcript", "Letter of Recommendation"],
  },
  {
    id: "2",
    name: "First Generation Student Fund",
    amount: 3500,
    deadline: "2025-04-01",
    eligibility: ["First Gen", "Any Major", "Any GPA"],
    matchPercentage: 100,
    description: "Supporting first-generation college students in their educational journey.",
    requirements: ["Family Income Form", "Essay (300 words)", "Proof of First Gen Status"],
  },
  {
    id: "3",
    name: "Community Service Award",
    amount: 2500,
    deadline: "2025-02-28",
    eligibility: ["100+ Service Hours", "Demonstrated Leadership", "Any GPA"],
    matchPercentage: 85,
    description: "Recognizing students committed to community service and social impact.",
    requirements: ["Service Hours Documentation", "Essay (400 words)", "Reference Letter"],
  },
  {
    id: "4",
    name: "Business Leadership Scholarship",
    amount: 4000,
    deadline: "2025-03-30",
    eligibility: ["Business Major", "GPA 3.2+", "Leadership Experience"],
    matchPercentage: 80,
    description: "For business students demonstrating leadership potential and academic excellence.",
    requirements: ["Resume", "Leadership Essay (500 words)", "Two References"],
  },
  {
    id: "5",
    name: "International Student Welcome",
    amount: 6000,
    deadline: "2025-05-15",
    eligibility: ["International Student", "Any Major", "GPA 3.0+"],
    matchPercentage: 90,
    description: "Supporting international students pursuing higher education in the US.",
    requirements: ["I-20 Form", "Essay", "Financial Documentation", "Passport Copy"],
  },
]

export default function Page() {
  const [applications, setApplications] = useState<Application[]>([])
  const [activeTab, setActiveTab] = useState("dashboard")
  const [documents, setDocuments] = useState<Document[]>([])

  const upcomingDeadlines = scholarships
    .map((s) => ({
      ...s,
      daysUntil: Math.ceil((new Date(s.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
    }))
    .filter((s) => s.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 3)

  const applyToScholarship = (scholarshipId: string) => {
    const scholarship = scholarships.find((s) => s.id === scholarshipId)
    if (scholarship && !applications.some((a) => a.scholarshipId === scholarshipId)) {
      setApplications([
        ...applications,
        {
          id: `app-${Date.now()}`,
          scholarshipId,
          scholarshipName: scholarship.name,
          status: "draft",
          deadline: scholarship.deadline,
          notes: "",
        },
      ])
    }
  }

  const updateApplicationStatus = (appId: string, status: Application["status"]) => {
    setApplications(
      applications.map((app) =>
        app.id === appId
          ? {
              ...app,
              status,
              submittedDate: status === "submitted" ? new Date().toISOString().split("T")[0] : app.submittedDate,
            }
          : app,
      ),
    )
  }

  const getStatusColor = (status: Application["status"]) => {
    switch (status) {
      case "submitted":
        return "bg-blue-100 text-blue-800"
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleDocumentUpload = (appId: string, file: File, docType: Document["type"]) => {
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      applicationId: appId,
      name: file.name,
      type: docType,
      uploadedDate: new Date().toISOString().split("T")[0],
      fileName: file.name,
    }
    setDocuments([...documents, newDoc])
  }

  const getApplicationDocuments = (appId: string) => {
    return documents.filter((d) => d.applicationId === appId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Financial Aid Navigator</h1>
              <p className="text-slate-600 mt-1">Your personal guide to scholarships and financial aid</p>
            </div>
            <BookOpen className="w-10 h-10 text-teal-600" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-slate-200">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="opportunities" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Opportunities</span>
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Applications</span>
            </TabsTrigger>
            <TabsTrigger value="assistant" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">AI Assistant</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-teal-50 border-teal-200">
                <CardHeader>
                  <CardTitle className="text-teal-900">Available Scholarships</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-teal-600">{scholarships.length}</p>
                  <p className="text-teal-700 text-sm mt-1">Total funding available</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-blue-900">Active Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-600">{applications.length}</p>
                  <p className="text-blue-700 text-sm mt-1">In progress or submitted</p>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="text-purple-900">Total Potential Aid</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-purple-600">
                    ${scholarships.reduce((acc, s) => acc + s.amount, 0).toLocaleString()}
                  </p>
                  <p className="text-purple-700 text-sm mt-1">Combined scholarship value</p>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Deadlines */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-500" />
                  Upcoming Deadlines
                </CardTitle>
                <CardDescription>Don't miss these important dates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingDeadlines.length > 0 ? (
                  upcomingDeadlines.map((scholarship) => (
                    <div
                      key={scholarship.id}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{scholarship.name}</h4>
                        <p className="text-sm text-slate-600">{scholarship.deadline}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={
                            scholarship.daysUntil <= 7
                              ? "bg-red-100 text-red-800 border-red-300"
                              : scholarship.daysUntil <= 14
                                ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                                : "bg-green-100 text-green-800 border-green-300"
                          }
                        >
                          {scholarship.daysUntil} days left
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => applyToScholarship(scholarship.id)}>
                          Apply
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>No upcoming deadlines in the next 90 days.</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Opportunities Tab */}
          <TabsContent value="opportunities" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {scholarships.map((scholarship) => (
                <Card key={scholarship.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{scholarship.name}</CardTitle>
                        <CardDescription>
                          ${scholarship.amount.toLocaleString()} • Deadline: {scholarship.deadline}
                        </CardDescription>
                      </div>
                      <Badge className="bg-teal-600 text-white whitespace-nowrap">
                        {scholarship.matchPercentage}% Match
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    <p className="text-sm text-slate-600">{scholarship.description}</p>
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Eligibility</h4>
                      <div className="flex flex-wrap gap-2">
                        {scholarship.eligibility.map((e, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {e}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm mb-2">Requirements</h4>
                      <ul className="text-xs text-slate-600 space-y-1">
                        {scholarship.requirements.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                  <div className="p-4 border-t border-slate-200">
                    <Button
                      onClick={() => applyToScholarship(scholarship.id)}
                      className="w-full bg-teal-600 hover:bg-teal-700"
                      disabled={applications.some((a) => a.scholarshipId === scholarship.id)}
                    >
                      {applications.some((a) => a.scholarshipId === scholarship.id) ? "Already Applied" : "Apply Now"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="space-y-4">
            {applications.length === 0 ? (
              <Card className="text-center py-12">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No Applications Yet</h3>
                <p className="text-slate-600 mb-4">Start applying to scholarships from the Opportunities tab</p>
                <Button onClick={() => setActiveTab("opportunities")} variant="outline">
                  Browse Scholarships
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => {
                  const appDocs = getApplicationDocuments(app.id)
                  const scholarship = scholarships.find((s) => s.id === app.scholarshipId)

                  return (
                    <Card key={app.id} className="overflow-hidden">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 truncate">{app.scholarshipName}</h3>
                            <p className="text-sm text-slate-600">Deadline: {app.deadline}</p>
                            {app.submittedDate && (
                              <p className="text-xs text-slate-500">Submitted: {app.submittedDate}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 flex-wrap justify-end">
                            <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                            <select
                              value={app.status}
                              onChange={(e) => updateApplicationStatus(app.id, e.target.value as Application["status"])}
                              className="px-3 py-1 text-sm border border-slate-200 rounded-md bg-white"
                            >
                              <option value="draft">Draft</option>
                              <option value="submitted">Submitted</option>
                              <option value="pending">Pending</option>
                              <option value="accepted">Accepted</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </div>
                        </div>

                        {/* Required Documents */}
                        {scholarship && (
                          <div className="mt-6 pt-6 border-t border-slate-200">
                            <h4 className="font-semibold text-slate-900 mb-4">Required Documents</h4>
                            <div className="space-y-3">
                              {scholarship.requirements.map((req, idx) => {
                                const docType = req.toLowerCase().includes("essay")
                                  ? "essay"
                                  : req.toLowerCase().includes("transcript")
                                    ? "transcript"
                                    : req.toLowerCase().includes("recommendation")
                                      ? "recommendation"
                                      : "other"
                                const uploaded = appDocs.some((d) => d.type === docType)

                                return (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                                  >
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-slate-900">{req}</p>
                                      {uploaded && (
                                        <p className="text-xs text-green-600 mt-1">
                                          ✓ Uploaded: {appDocs.find((d) => d.type === docType)?.uploadedDate}
                                        </p>
                                      )}
                                    </div>
                                    <label className="cursor-pointer">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={(e) => e.preventDefault()}
                                        className={uploaded ? "border-green-500 text-green-600" : ""}
                                      >
                                        {uploaded ? "Uploaded" : "Upload"}
                                      </Button>
                                      <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0]
                                          if (file) {
                                            handleDocumentUpload(app.id, file, docType as Document["type"])
                                          }
                                        }}
                                      />
                                    </label>
                                  </div>
                                )
                              })}
                            </div>

                            {/* Uploaded Documents */}
                            {appDocs.length > 0 && (
                              <div className="mt-6 pt-6 border-t border-slate-200">
                                <h4 className="font-semibold text-slate-900 mb-3">Uploaded Documents</h4>
                                <div className="space-y-2">
                                  {appDocs.map((doc) => (
                                    <div
                                      key={doc.id}
                                      className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200 text-sm"
                                    >
                                      <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-blue-500" />
                                        <div>
                                          <p className="font-medium text-slate-900">{doc.fileName}</p>
                                          <p className="text-xs text-slate-500">{doc.uploadedDate}</p>
                                        </div>
                                      </div>
                                      <Badge variant="secondary" className="text-xs">
                                        {doc.type}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </TabsContent>

          {/* AI Assistant Tab */}
          <TabsContent value="assistant" className="space-y-4">
            <Card className="h-[600px] flex flex-col">
              <CardHeader>
                <CardTitle>AI Financial Aid Assistant</CardTitle>
                <CardDescription>Ask questions about scholarships, applications, and financial aid</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <AIAssistant />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
