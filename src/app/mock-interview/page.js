"use client";

import { useEffect, useRef, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Check, LoaderCircle, Mic, MicOff, RefreshCw, Send, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { getApiErrorMessage } from "@/lib/api-error";

export default function MockInterviewPage() {
  const { user } = useAuth();
  const [role, setRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("mid-level");
  const [questions, setQuestions] = useState([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState("");
  const [answers, setAnswers] = useState({});
  const [evaluations, setEvaluations] = useState({});
  const [activeAnswer, setActiveAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [evaluatingId, setEvaluatingId] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const savedContext = sessionStorage.getItem("pitchmate-role-context");
    if (!savedContext) return;
    const timer = window.setTimeout(() => {
      try {
        const context = JSON.parse(savedContext);
        if (typeof context.role === "string") setRole(context.role);
        if (typeof context.experienceLevel === "string") setExperienceLevel(context.experienceLevel);
      } catch (contextError) {
        console.error("Could not read saved interview role:", contextError);
      }
      sessionStorage.removeItem("pitchmate-role-context");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const activeQuestionObj = questions.find((q) => q.id === selectedQuestionId) || questions[0];
  const answeredCount = Object.keys(evaluations).length;

  async function fetchQuestions(targetRole, level) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole, experienceLevel: level }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(getApiErrorMessage(data.error, "Failed to load interview questions."));

      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setSelectedQuestionId(data.questions[0].id);
        setActiveAnswer("");
        setEvaluations({});
        setAnswers({});
        setStarted(true);
      } else {
        throw new Error("No questions received from AI.");
      }
    } catch (reqError) {
      console.error("Mock interview fetch failed:", reqError);
      setError(reqError.message || "Failed to load questions. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswer(event) {
    event.preventDefault();
    const cleanedAnswer = activeAnswer.trim();
    if (!cleanedAnswer || busy || !activeQuestionObj) return;

    const qId = activeQuestionObj.id;
    setEvaluatingId(qId);
    setError("");

    try {
      const response = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          experienceLevel,
          action: "evaluate",
          question: activeQuestionObj.question,
          candidateAnswer: cleanedAnswer,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(getApiErrorMessage(data.error, "Failed to evaluate answer."));

      const evalData = data.evaluation;
      const updatedEvals = { ...evaluations, [qId]: evalData };
      const updatedAnswers = { ...answers, [qId]: cleanedAnswer };
      setEvaluations(updatedEvals);
      setAnswers(updatedAnswers);

      if (user) {
        try {
          await addDoc(collection(db, "users", user.uid, "interviews"), {
            role,
            experienceLevel,
            questionId: qId,
            questionText: activeQuestionObj.question,
            candidateAnswer: cleanedAnswer,
            ...evalData,
            createdAt: serverTimestamp(),
          });
        } catch (fsErr) {
          console.error("Failed to save interview response to workspace:", fsErr);
        }
      }
    } catch (evalError) {
      console.error("Evaluation failed:", evalError);
      setError(evalError.message || "Failed to evaluate answer. Please try again.");
    } finally {
      setEvaluatingId("");
    }
  }

  function toggleSpeechInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not available in this browser. Please type your answer.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.onresult = (event) => {
        let transcriptText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcriptText += event.results[i][0].transcript;
        }
        setActiveAnswer(transcriptText);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch (speechErr) {
      console.error("Speech recognition error:", speechErr);
      setError("Could not start microphone.");
      setListening(false);
    }
  }

  function selectQuestion(q) {
    setSelectedQuestionId(q.id);
    setActiveAnswer(answers[q.id] || "");
    setError("");
  }

  function handleStart(event) {
    event.preventDefault();
    if (!role.trim()) {
      setError("Please enter a target role.");
      return;
    }
    fetchQuestions(role, experienceLevel);
  }
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-8 pb-16 pt-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Adaptive 5-Question Interview Practice
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">AI Mock Interviewer</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Practice role-specific interview questions, speak with your microphone or type answers, and receive instant AI feedback.
          </p>
        </div>

        {!started ? (
          <form onSubmit={handleStart} className="glass-surface space-y-6 rounded-3xl p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-300">
                Target Role / Title *
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer, Product Manager"
                  className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-300">
                Experience Level
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm bg-zinc-900 text-white"
                >
                  <option value="junior">Junior / Entry-level</option>
                  <option value="mid-level">Mid-level</option>
                  <option value="senior">Senior / Lead</option>
                  <option value="executive">Executive / Director</option>
                </select>
              </label>
            </div>

            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

            <button
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200/20 bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold shadow-[0_0_24px_rgba(124,58,237,0.2)] transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Generating 5 Questions..." : "Start Interview Round"}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-white/[0.08] bg-black/20 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">{role} ({experienceLevel})</p>
                <h2 className="mt-1 text-xl font-bold">Question Progress</h2>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-zinc-300 font-medium">Answered: <strong className="text-violet-300">{answeredCount}</strong> / 5</span>
                <button
                  type="button"
                  onClick={() => fetchQuestions(role, experienceLevel)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/[0.08]"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Regenerate 5 Questions
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-5">
              {questions.map((q, idx) => {
                const isSelected = q.id === selectedQuestionId;
                const isAnswered = !!evaluations[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuestion(q)}
                    className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-violet-500/60 bg-violet-500/10 shadow-[0_0_25px_rgba(124,58,237,0.2)]"
                        : "border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-violet-300">Q{idx + 1}</span>
                      {isAnswered && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300"><Check className="h-3 w-3" /></span>}
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs font-medium text-zinc-200">{q.question}</p>
                    <div className="mt-4 flex items-center gap-2 pt-2 border-t border-white/[0.05] text-[10px] text-zinc-400">
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5">{q.category}</span>
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5">{q.difficulty}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeQuestionObj && (
              <div className="glass-surface space-y-6 rounded-3xl p-6 sm:p-8">
                <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.04] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">Active Question ({activeQuestionObj.category} · {activeQuestionObj.difficulty})</span>
                    {evaluations[activeQuestionObj.id] && (
                      <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                        Score: {evaluations[activeQuestionObj.id].score}/10
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">{activeQuestionObj.question}</h3>
                </div>

                <form onSubmit={submitAnswer} className="space-y-4">
                  <label className="block text-sm font-medium text-zinc-300">
                    Your Answer
                    <textarea
                      required
                      rows={5}
                      value={activeAnswer}
                      onChange={(e) => setActiveAnswer(e.target.value)}
                      placeholder="Structure your answer using STAR method or clear technical reasoning..."
                      className="glass-input mt-2 w-full resize-y rounded-xl px-4 py-3 text-sm"
                    />
                  </label>

                  {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={toggleSpeechInput}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                        listening
                          ? "border-rose-300/30 bg-rose-500/10 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.12)] animate-pulse"
                          : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      {listening ? <MicOff className="h-4 w-4 text-rose-400" /> : <Mic className="h-4 w-4 text-violet-400" />}
                      {listening ? "Listening... (Click to Stop)" : "Answer with Mic"}
                    </button>

                    <button
                      type="submit"
                      disabled={evaluatingId === activeQuestionObj.id || !activeAnswer.trim()}
                      className="inline-flex items-center gap-2 rounded-xl border border-violet-200/20 bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold shadow-[0_0_24px_rgba(124,58,237,0.2)] transition hover:brightness-110 disabled:opacity-60"
                    >
                      {evaluatingId === activeQuestionObj.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      {evaluatingId === activeQuestionObj.id ? "Evaluating Answer..." : "Submit Answer & Get Feedback"}
                    </button>
                  </div>
                </form>

                {evaluations[activeQuestionObj.id] && (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">AI Interview Feedback</h4>
                      <span className="rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-1.5 text-base font-bold text-emerald-200">
                        {evaluations[activeQuestionObj.id].score} / 10
                      </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <h5 className="text-xs font-semibold text-emerald-300">Key Strengths</h5>
                        <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                          {evaluations[activeQuestionObj.id].strengths?.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-rose-300">Areas to Improve</h5>
                        <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                          {evaluations[activeQuestionObj.id].improvements?.map((imp, i) => (
                            <li key={i}>• {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {evaluations[activeQuestionObj.id].sampleBetterAnswer && (
                      <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
                        <h5 className="text-xs font-semibold text-indigo-300">Sample Strong Answer</h5>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-300">{evaluations[activeQuestionObj.id].sampleBetterAnswer}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

