
import { useState } from 'react'
import {
  LayoutDashboard, FileText, MessageCircle, Brain, Settings,
  Video, Search, Sparkles, Copy, Download, Send, Plus,
  ChevronRight, ChevronLeft, CheckCircle2, XCircle,
  Menu, X, LoaderCircle, BookOpen, Clock, Lightbulb
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './App.css'

const API = 'http://127.0.0.1:8000'

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'summary', label: 'Video Summary', icon: FileText },
  { id: 'ask', label: 'Ask AI', icon: MessageCircle },
  { id: 'quiz', label: 'Quiz & Practice', icon: Brain },
]

const suggestions = [
  'Explain the main concept simply.',
  'Give me a real-world example.',
  'What are the most important points?',
  'Explain a difficult concept step by step.',
]

function normalizeMarkdown(content) {
  return String(content || '')
    .replace(/\\([*_`])/g, '$1')
    .replace(/\r\n/g, '\n')
}

function MarkdownContent({ content }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ children, ...props }) => (
          <a {...props} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ),
      }}
    >
      {normalizeMarkdown(content)}
    </ReactMarkdown>
  )
}

function App() {
  const [page, setPage] = useState('overview')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [url, setUrl] = useState('')
  const [mode, setMode] = useState('Quick Summary')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [video, setVideo] = useState(null)

  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [asking, setAsking] = useState(false)

  const [quiz, setQuiz] = useState([])
  const [answers, setAnswers] = useState({})
  const [quizIndex, setQuizIndex] = useState(0)
  const [quizState, setQuizState] = useState('intro')
  const [generatingQuiz, setGeneratingQuiz] = useState(false)

  const navigate = (nextPage) => {
    setPage(nextPage)
    setMobileMenu(false)
    setError('')
  }

  async function analyzeVideo(event) {
    event?.preventDefault()

    if (!url.trim()) {
      setError('Please enter a YouTube video URL.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), mode }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Video analysis failed.')
      }

      setVideo(data)
      setMessages([])
      setQuiz([])
      setAnswers({})
      setQuizState('intro')
      navigate('summary')
    } catch (err) {
      setError(err.message || 'Could not connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  async function askAI(text = question) {
    const prompt = text.trim()

    if (!prompt || !video?.video_id || asking) return

    setQuestion('')
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: prompt },
    ])
    setAsking(true)

    try {
      const response = await fetch(`${API}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_id: video.video_id,
          question: prompt,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to get an answer.')
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.answer },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Error: ${err.message}`,
        },
      ])
    } finally {
      setAsking(false)
    }
  }

  async function generateQuiz() {
    if (!video?.video_id) return

    setGeneratingQuiz(true)
    setError('')

    try {
      const response = await fetch(`${API}/api/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: video.video_id }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Quiz generation failed.')
      }

      if (!Array.isArray(data.questions) || !data.questions.length) {
        throw new Error('The backend returned an empty quiz.')
      }

      setQuiz(data.questions)
      setAnswers({})
      setQuizIndex(0)
      setQuizState('active')
    } catch (err) {
      setError(err.message)
    } finally {
      setGeneratingQuiz(false)
    }
  }

  function finishQuiz() {
    setQuizState('results')
  }

  function retakeQuiz() {
    setAnswers({})
    setQuizIndex(0)
    setQuizState('active')
  }

  const score = quiz.reduce((total, item, index) => (
    total + (answers[index] === item.correct_answer ? 1 : 0)
  ), 0)

  function copySummary() {
    if (video?.summary) {
      navigator.clipboard.writeText(video.summary)
    }
  }

  function downloadSummary() {
    if (!video?.summary) return

    const blob = new Blob(
      [`# ${video.title}\n\n${video.summary}`],
      { type: 'text/markdown' }
    )

    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'video-summary.md'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const activePage = navigation.find((item) => item.id === page)

  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Video size={23} /></div>
          <div>
            <h2>Video AI Studio</h2>
            <span>LEARN SMARTER</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {page === id && (
                <ChevronRight size={16} className="nav-chevron" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={17} /></div>
            <strong>Learn without limits</strong>
            <p>Turn any video into an interactive learning experience.</p>
          </div>

          <button className="nav-item settings-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-footer">
            Video AI Studio · Powered by Groq
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMobileMenu(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{activePage?.label || 'Overview'}</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot" /> AI services ready
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="error-banner">
              <XCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {page === 'overview' && (
            <section className="overview-page">
              <div className="welcome-heading">
                <div className="eyebrow">
                  <Sparkles size={15} /> YOUR AI LEARNING COMPANION
                </div>
                <h1>Turn YouTube videos<br /><span>into knowledge.</span></h1>
                <p>
                  Summarize, understand, and master any video with your
                  personal AI study assistant.
                </p>
              </div>

              <form className="analyze-card" onSubmit={analyzeVideo}>
                <label className="field-label">YOUTUBE VIDEO URL</label>

                <div className="url-input-wrap">
                  <Video size={21} />
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste a YouTube video link here..."
                  />
                  {url && (
                    <button type="button" onClick={() => setUrl('')}>
                      <X size={17} />
                    </button>
                  )}
                </div>

                <div className="mode-label">
                  CHOOSE YOUR SUMMARY STYLE
                </div>

                <div className="mode-options">
                  {['Quick Summary', 'Detailed Summary', 'Study Notes'].map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`mode-option ${mode === item ? 'selected' : ''}`}
                      onClick={() => setMode(item)}
                    >
                      {item === 'Quick Summary' ? <Clock size={17} /> :
                        item === 'Detailed Summary' ? <FileText size={17} /> :
                          <BookOpen size={17} />}
                      {item}
                    </button>
                  ))}
                </div>

                <button
                  className="primary-button analyze-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="spin" size={19} />
                      Analyzing video...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Analyze Video
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>

                <div className="privacy-note">
                  Your video transcript is processed securely for your learning session.
                </div>
              </form>

              <div className="section-heading">
                <div>
                  <h2>Everything you need to learn</h2>
                  <p>One video. Multiple ways to understand it.</p>
                </div>
              </div>

              <div className="feature-grid">
                <Feature icon={FileText} title="AI Summaries" text="Get clear, structured summaries in seconds." />
                <Feature icon={MessageCircle} title="Ask AI" text="Ask questions and understand concepts deeply." />
                <Feature icon={Brain} title="Smart Quizzes" text="Test your knowledge with AI-generated questions." />
              </div>

              <div className="recent-section">
                <div className="section-heading">
                  <div>
                    <h2>Recent activity</h2>
                    <p>Your latest learning sessions</p>
                  </div>
                </div>

                {video ? (
                  <button
                    className="recent-card"
                    onClick={() => navigate('summary')}
                  >
                    <div className="recent-icon"><Video /></div>
                    <div>
                      <strong>{video.title}</strong>
                      <p>{video.category} · {video.mode}</p>
                    </div>
                    <ChevronRight />
                  </button>
                ) : (
                  <div className="empty-recent">
                    <div className="empty-icon"><Search size={23} /></div>
                    <strong>No videos analyzed yet</strong>
                    <p>Paste a YouTube link above to start your first learning session.</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {page === 'summary' && (
            <section className="workspace-page">
              <PageHeading
                eyebrow="YOUR LEARNING WORKSPACE"
                title="Video Summary"
                subtitle="Your video, transformed into clear and actionable knowledge."
              />

              {!video ? (
                <EmptyState
                  text="No video has been analyzed yet."
                  action="Analyze a video"
                  onClick={() => navigate('overview')}
                />
              ) : (
                <>
                  <div className="video-info-card">
                    <div className="video-thumbnail"><Video size={34} /></div>
                    <div className="video-details">
                      <div className="badges">
                        <span className="category-badge">{video.category}</span>
                        <span className="mode-badge">{video.mode}</span>
                      </div>
                      <h2>{video.title}</h2>
                      <p>Video ID: {video.video_id}</p>
                    </div>
                  </div>

                  <div className="summary-toolbar">
                    <span><Sparkles size={16} /> AI-generated summary</span>
                    <div>
                      <button className="outline-button" onClick={copySummary}>
                        <Copy size={15} /> Copy
                      </button>
                      <button className="outline-button" onClick={downloadSummary}>
                        <Download size={15} /> Download
                      </button>
                    </div>
                  </div>

                  <article className="summary-content">
                    <div className="summary-content-heading">
                      <Lightbulb size={20} />
                      <h3>Summary</h3>
                    </div>

                    <div className="summary-text">
                      <MarkdownContent content={video.summary} />
                    </div>
                  </article>

                  <div className="summary-actions">
                    <button
                      className="primary-button"
                      onClick={() => navigate('ask')}
                    >
                      <MessageCircle size={17} />
                      Ask AI about this video
                    </button>

                    <button
                      className="outline-button"
                      onClick={() => navigate('quiz')}
                    >
                      <Brain size={17} />
                      Take a quiz
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {page === 'ask' && (
            <section className="workspace-page chat-page">
              <PageHeading
                eyebrow="YOUR AI STUDY ASSISTANT"
                title="Ask AI"
                subtitle="Explore ideas, clarify concepts, and go deeper into your video."
              />

              {!video ? (
                <EmptyState
                  text="Analyze a YouTube video first to start asking questions."
                  action="Analyze a video"
                  onClick={() => navigate('overview')}
                />
              ) : (
                <div className="chat-card">
                  <div className="chat-context">
                    <div className="context-icon"><Video size={19} /></div>
                    <div>
                      <span>ASKING ABOUT</span>
                      <strong>{video.title}</strong>
                    </div>
                    <button
                      className="new-chat-button"
                      onClick={() => setMessages([])}
                    >
                      <Plus size={15} /> New chat
                    </button>
                  </div>

                  <div className="chat-messages">
                    {messages.length === 0 ? (
                      <div className="chat-welcome">
                        <div className="chat-welcome-icon">
                          <Sparkles size={25} />
                        </div>
                        <h3>What would you like to understand?</h3>
                        <p>
                          Ask anything about the analyzed video or try one of these prompts.
                        </p>

                        <div className="suggestion-grid">
                          {suggestions.map((item) => (
                            <button
                              key={item}
                              onClick={() => askAI(item)}
                            >
                              {item}
                              <ChevronRight size={15} />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      messages.map((message, index) => (
                        <div
                          key={index}
                          className={`message-row ${message.role}`}
                        >
                          <div className="message-avatar">
                            {message.role === 'assistant' ?
                              <Sparkles size={16} /> : 'You'}
                          </div>

                          <div className="message-bubble">
                            {message.role === 'assistant' ? (
                              <MarkdownContent content={message.content} />
                            ) : (
                              message.content
                            )}
                          </div>
                        </div>
                      ))
                    )}

                    {asking && (
                      <div className="typing-indicator">
                        <LoaderCircle className="spin" size={17} />
                        AI is thinking...
                      </div>
                    )}
                  </div>

                  <form
                    className="chat-input-area"
                    onSubmit={(e) => {
                      e.preventDefault()
                      askAI()
                    }}
                  >
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask a question about this video..."
                    />
                    <button
                      className="send-button"
                      disabled={!question.trim() || asking}
                    >
                      <Send size={18} />
                    </button>
                  </form>

                  <p className="chat-footnote">
                    AI answers are generated using the analyzed video transcript.
                  </p>
                </div>
              )}
            </section>
          )}

          {page === 'quiz' && (
            <section className="workspace-page">
              <PageHeading
                eyebrow="TEST YOUR UNDERSTANDING"
                title="Quiz & Practice"
                subtitle="Turn what you've watched into knowledge that sticks."
              />

              {!video ? (
                <EmptyState
                  text="Analyze a YouTube video first to generate a quiz."
                  action="Analyze a video"
                  onClick={() => navigate('overview')}
                />
              ) : (
                <div className="quiz-card">
                  <div className="quiz-context">
                    <Video size={18} />
                    <span>{video.title}</span>
                  </div>

                  {quizState === 'intro' && (
                    <div className="quiz-intro">
                      <div className="quiz-hero-icon"><Brain size={31} /></div>
                      <span className="eyebrow">READY TO PRACTICE?</span>
                      <h2>Check what you've learned.</h2>
                      <p>
                        Generate a 5-question quiz based on your analyzed video transcript.
                        Choose an answer for each question and see your results at the end.
                      </p>

                      <div className="quiz-stats">
                        <div><strong>5</strong><span>Questions</span></div>
                        <div><strong>MCQ</strong><span>Question type</span></div>
                        <div><strong>AI</strong><span>Generated</span></div>
                      </div>

                      <button
                        className="primary-button"
                        onClick={generateQuiz}
                        disabled={generatingQuiz}
                      >
                        {generatingQuiz ? (
                          <>
                            <LoaderCircle className="spin" size={18} />
                            Generating quiz...
                          </>
                        ) : (
                          <>
                            <Sparkles size={18} />
                            Generate Quiz
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {quizState === 'active' && quiz.length > 0 && (
                    <div className="active-quiz">
                      <div className="quiz-progress-top">
                        <span>QUESTION {quizIndex + 1} OF {quiz.length}</span>
                        <span>
                          {Math.round(((quizIndex + 1) / quiz.length) * 100)}% completed
                        </span>
                      </div>

                      <div className="progress-track">
                        <div style={{
                          width: `${((quizIndex + 1) / quiz.length) * 100}%`
                        }} />
                      </div>

                      <h2>{quiz[quizIndex].question}</h2>

                      <div className="answer-options">
                        {quiz[quizIndex].options.map((option, index) => (
                          <button
                            key={index}
                            className={`answer-option ${answers[quizIndex] === option ? 'chosen' : ''}`}
                            onClick={() => setAnswers((prev) => ({
                              ...prev,
                              [quizIndex]: option,
                            }))}
                          >
                            <span className="option-letter">
                              {String.fromCharCode(65 + index)}
                            </span>
                            {option}
                            {answers[quizIndex] === option && (
                              <CheckCircle2 size={18} />
                            )}
                          </button>
                        ))}
                      </div>

                      <div className="quiz-navigation">
                        <button
                          className="outline-button"
                          disabled={quizIndex === 0}
                          onClick={() => setQuizIndex((i) => i - 1)}
                        >
                          <ChevronLeft size={17} /> Previous
                        </button>

                        {quizIndex < quiz.length - 1 ? (
                          <button
                            className="primary-button"
                            onClick={() => setQuizIndex((i) => i + 1)}
                          >
                            Next question <ChevronRight size={17} />
                          </button>
                        ) : (
                          <button
                            className="primary-button"
                            onClick={finishQuiz}
                          >
                            Finish quiz <CheckCircle2 size={17} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {quizState === 'results' && (
                    <div className="quiz-results">
                      <div className="result-icon"><CheckCircle2 size={34} /></div>
                      <span className="eyebrow">QUIZ COMPLETED</span>
                      <h2>Your results</h2>

                      <div className="score-number">
                        {Math.round((score / quiz.length) * 100)}
                        <span>%</span>
                      </div>

                      <p>You got {score} out of {quiz.length} questions correct.</p>

                      <div className="result-breakdown">
                        <div><CheckCircle2 /><strong>{score}</strong><span>Correct</span></div>
                        <div><XCircle /><strong>{quiz.length - score}</strong><span>Incorrect</span></div>
                      </div>

                      <div className="review-answers">
                        {quiz.map((item, index) => {
                          const correct = answers[index] === item.correct_answer

                          return (
                            <div className="review-item" key={index}>
                              <div className="review-question">
                                {correct ?
                                  <CheckCircle2 className="correct-icon" /> :
                                  <XCircle className="wrong-icon" />}
                                <strong>Q{index + 1}. {item.question}</strong>
                              </div>
                              <p>Your answer: {answers[index] || 'Not answered'}</p>
                              {!correct && (
                                <p className="correct-answer">
                                  Correct answer: {item.correct_answer}
                                </p>
                              )}
                            </div>
                          )
                        })}
                      </div>

                      <div className="result-actions">
                        <button className="primary-button" onClick={retakeQuiz}>
                          Retake quiz
                        </button>
                        <button
                          className="outline-button"
                          onClick={() => navigate('summary')}
                        >
                          Return to summary
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div className="feature-card">
      <div className="feature-icon"><Icon size={21} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

function PageHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  )
}

function EmptyState({ text, action, onClick }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Video size={25} /></div>
      <h3>No video selected</h3>
      <p>{text}</p>
      <button className="primary-button" onClick={onClick}>
        {action}<ChevronRight size={17} />
      </button>
    </div>
  )
}

export default App
