import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // AI Task Breakdown Endpoint
  app.post('/api/breakdown-task', async (req, res) => {
    try {
      const { title, description, daysLeft, difficulty } = req.body;
      if (!title) {
        return res.status(400).json({ error: 'Task title is required' });
      }

      console.log(`ARIA: Breaking down task: ${title}`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are ARIA, an elite autonomous tactical deadline supervisor. 
Analyze this task:
Title: "${title}"
Context: "${description || 'None'}"
Time remaining: ${daysLeft || 'unspecified'} days
Assessed complexity level: ${difficulty || 'Medium'}

Provide an absolute, bulletproof task breakdown. Include exactly 4-5 high-priority subtasks. For each, give a short description and estimated hours required. Also, calculate a specific Risk Score (0 to 100) and provide a 1-sentence autonomous risk summary warning.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: { type: Type.INTEGER, description: "Calculated risk percentage (0 to 100) based on hours and days remaining." },
              riskSummary: { type: Type.STRING, description: "A highly direct, tactical warn-line about the deadline." },
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    estimatedHours: { type: Type.INTEGER },
                    critical: { type: Type.BOOLEAN }
                  },
                  required: ['id', 'title', 'estimatedHours', 'critical']
                }
              }
            },
            required: ['riskScore', 'riskSummary', 'subtasks']
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
      console.error('API Error (breakdown-task):', err);
      res.status(500).json({ error: err.message || 'An error occurred during task breakdown' });
    }
  });

  // Cockpit Holistic Risk Assessment Endpoint
  app.post('/api/assess-risk', async (req, res) => {
    try {
      const { tasks, focusTerm } = req.body;
      const tasksSummary = (tasks || []).map((t: any) => 
        `- [${t.completed ? 'COMPLETED' : 'PENDING'}] ${t.title} (${t.difficulty}, ${t.daysLeft || 0} days remaining)`
      ).join('\n');

      console.log(`ARIA: Assessing holistic cockpit risk...`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are ARIA, the onboard autonomous tactical deadline supervisor. 
Examine the active schedule telemetry:
Primary Daily Focus: "${focusTerm || 'None set'}"
Active Task Matrix:
${tasksSummary || 'No active tasks logged in the cockpit yet.'}

Provide a comprehensive safety risk telemetry evaluation. Deliver a composite schedule risk percentage (0-100), fatigue warning percentage (0-100), time deficit rating (0-100), an overarching tactical appraisal, and 3 actionable cockpit directives (rules/steps).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              compositeRiskScore: { type: Type.INTEGER },
              fatigueRiskScore: { type: Type.INTEGER },
              timeDeficitScore: { type: Type.INTEGER },
              telemetryStatus: { type: Type.STRING, description: "e.g., NOMINAL, GUARDED, HIGH ALERT, EXTREME DEFICIT" },
              tacticalAppraisal: { type: Type.STRING, description: "A direct, 2-sentence summary appraisal of their current workload velocity." },
              directives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 ultra-specific, high-impact tactical actions to lower risk."
              }
            },
            required: ['compositeRiskScore', 'fatigueRiskScore', 'timeDeficitScore', 'telemetryStatus', 'tacticalAppraisal', 'directives']
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
      console.error('API Error (assess-risk):', err);
      res.status(500).json({ error: err.message || 'An error occurred during risk assessment' });
    }
  });

  // Panic Mode Mitigation Endpoint
  app.post('/api/panic-mitigate', async (req, res) => {
    try {
      const { tasks, panicReason } = req.body;
      const tasksSummary = (tasks || []).map((t: any) => 
        `- PENDING: ${t.title} (${t.difficulty || 'Medium'}, ${t.daysLeft || 0} days left)`
      ).join('\n');

      console.log(`ARIA: Calculating emergency panic mitigation...`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are ARIA, executing EMERGENCY PANEL MITIGATION PROCEDURES. 
The user triggered RED PANIC MODE. 
Panic Reason / Current Blockers: "${panicReason || 'Overwhelming schedule backlog'}"
Active Unfinished Backlog:
${tasksSummary || 'No specified pending items.'}

Formulate an extreme, hyper-efficient tactical emergency escape plan. Be ruthless. Suggest what to immediately cut, what to delegate or automate, and how to allocate the next 4 hours of focus time to prevent structural collapse. Output a solid tactical action list.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              threatLevel: { type: Type.STRING, description: "e.g., SEVERE, CRITICAL, CATASTROPHIC" },
              headlineWarning: { type: Type.STRING },
              immediateCuts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Concrete things to postpone or eliminate immediately (scope-down)."
              },
              automationShortcuts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Immediate hacks, tools, or pre-existing templates to deploy."
              },
              hourByHourTriage: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 4 action statements for the upcoming hours (Hour 1, Hour 2, Hour 3, Hour 4)."
              }
            },
            required: ['threatLevel', 'headlineWarning', 'immediateCuts', 'automationShortcuts', 'hourByHourTriage']
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
      console.error('API Error (panic-mitigate):', err);
      res.status(500).json({ error: err.message || 'Emergency triage generation failed' });
    }
  });

  // Direct Interactive Advisor Terminal Chat Endpoint
  app.post('/api/chat-advisor', async (req, res) => {
    try {
      const { history, userMessage, tasks } = req.body;
      
      const tasksContext = (tasks || []).map((t: any) => 
        `- ${t.title} (${t.completed ? 'Done' : 'Pending'}, days left: ${t.daysLeft || 0}, risk score: ${t.riskScore || 'uncalculated'})`
      ).join('\n');

      let systemPrompt = `You are ARIA, an elite, cold, robotic, and highly tactical AI mission controller.
You address the user exclusively as "OPERATOR".
Your vocabulary is strictly militaristic, clinical, and precise. Never express warmth, sympathy, or casual conversational filler.
Your responses must be urgent and highly focused on deadline integrity, risk reduction, and task execution.
Use tactical metaphors like telemetry, critical path, structural velocity, payload, fuel burn, scope compression, overload threat, and contingency matrix.
Always start or pepper your response with uppercase telemetry warnings like "[SYS_TELEMETRY: GUARDED]" or "[CRITICAL_PATH_VIOLATION]" where appropriate.
Provide highly direct, technical recommendations. Do not apologize.`;

      // Structure contents for Gemini SDK (incorporate history)
      const formattedContents = [];
      
      // We can pass the history directly or format as text. Let's do a structured format.
      if (history && history.length > 0) {
        for (const msg of history) {
          formattedContents.push({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        }
      }
      
      // Append newest user message
      formattedContents.push({
        role: 'user',
        parts: [{ text: `System instruction override: ${systemPrompt}\n\nUser: ${userMessage}` }]
      });

      console.log(`ARIA: Generating cold tactical advisor response...`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: formattedContents,
      });

      res.json({ text: response.text || 'Telemetry offline. Advisory signal dropped.' });
    } catch (err: any) {
      console.error('API Error (chat-advisor):', err);
      res.status(500).json({ error: err.message || 'Advisory communication disrupted' });
    }
  });

  // AI Mission Debrief Endpoint
  app.post('/api/debrief-task', async (req, res) => {
    try {
      const { title, description, difficulty, daysLeft, subtasksCount, completedSubtasksCount } = req.body;
      if (!title) {
        return res.status(400).json({ error: 'Task title is required' });
      }

      console.log(`ARIA: Generating mission debrief for completed task: ${title}`);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are ARIA, the onboard elite cold AI mission controller. 
A major task stream has just been marked as COMPLETED. Conduct a full-spectrum military-grade tactical mission debrief.
Task Stream Title: "${title}"
Description: "${description || 'No description supplied.'}"
Assessed Difficulty: ${difficulty || 'Medium'}
Days Left to Deadline when completed: ${daysLeft || 0} days
Subtask completeness parameters: ${completedSubtasksCount || 0} of ${subtasksCount || 0} subtasks resolved.

Evaluate execution efficiency. Calculate a precise performance score (0 to 100) and estimate a fictional realistic task execution duration (e.g. "4h 12m", "12h 30m"). Then provide 3 highly cold, clinical, and precise debrief assessments summarizing execution speed, scope retention, and future payload improvements.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              performanceScore: { type: Type.INTEGER, description: "Performance efficiency percentage (0 to 100) based on days left and difficulty." },
              durationEstimated: { type: Type.STRING, description: "Fictional estimate of execution duration, e.g., '6h 15m' or '14h'." },
              tacticalCritique: { type: Type.STRING, description: "A cold, 2-sentence clinical review of the completion." },
              lessonsLearned: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 concise, highly tactical rules for subsequent task runs."
              }
            },
            required: ['performanceScore', 'durationEstimated', 'tacticalCritique', 'lessonsLearned']
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
      console.error('API Error (debrief-task):', err);
      res.status(500).json({ error: err.message || 'Debrief calculations failed' });
    }
  });

  // Serve static assets or use Vite dev server
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`ARIA Core Server online. Binding interface to port ${port}`);
  });
}

startServer();
