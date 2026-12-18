/** A planning checklist in cases: one wire-sequence example, then independent examples of side effects, engagement, residual problems, next steps and anchorage. */
export default {
  scenario: 'plan-beyond-alignment',
  title: 'Plan Beyond Alignment — A Planning Checklist in Cases',
  fps: 30,
  width: 1080,
  height: 1920,
  fadeIn: 0.3,
  fadeOut: 0.6,
  tts: {
    provider: 'fish',
    model: 's3-pro-free',
    voice: 'd66f7b7c41464e968598bc2f7ba65987',
    format: 'mp3'
  },
  shots: [
    {
      id: 'planning-question',
      label: 'A question: how do we build a treatment plan?',
      stage: 0,
      at: 0,
      duration: 6.7,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.9, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'A question comes to mind: how do we build a suitable, complete treatment plan?' }]
    },
    {
      id: 'ask-what-they-want',
      label: 'Ask what the patient wants done',
      stage: 0,
      at: 0,
      duration: 7.9,
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.86, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'First, ask the patient more than once, and more than one question: what do they want done?' }]
    },
    {
      id: 'main-problem-and-goal',
      label: 'Clarify the main problem and the desired end result',
      stage: 0,
      at: 0,
      duration: 11.7,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.88, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'What is the main problem, and how do they want their teeth at the end? That defines the chief complaint and the reason for the visit.' }]
    },
    {
      id: 'habit-cause-open-bite',
      label: 'Independent example — habit-related anterior open bite',
      stage: 9,
      at: 2.3,
      duration: 7.1,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'Once we know the chief complaint, we must also know what is causing the problem.' }]
    },
    {
      id: 'occlusion-cause-class-three',
      label: 'Independent example — Class Three occlusion',
      stage: 8,
      at: 2.3,
      duration: 6.7,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'And how it may have been affected by habits, age, occlusion, and so on.' }]
    },
    {
      id: 'rehearse-wire-sequence',
      label: 'Case A — begin the 12, 14, 16 wire sequence',
      stage: 1,
      at: 0.2,
      duration: 8.6,
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.84, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'When building the plan, first imagine how the case changes if we engage twelve, fourteen, and sixteen wires.' }]
    },
    {
      id: 'crowns-after-wire-sequence',
      label: 'Case A — crowns after the round-wire sequence',
      stage: 3,
      at: 4.8,
      duration: 3.3,
      camera: { preset: 'upperOcclusal', fit: 'upperAnterior', margin: 0.84, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'And how the crowns will align.' }]
    },
    {
      id: 'roller-coaster-example',
      label: 'Independent example — roller-coaster occlusal plane',
      stage: 4,
      at: 2.3,
      duration: 7.9,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'ROLLER COASTER', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Then imagine the side effects of those crown changes. Could we cause a roller coaster, for example?' }]
    },
    {
      id: 'flaring-example',
      label: 'Case A — flaring and protrusion risk',
      stage: 1,
      at: 5.3,
      duration: 3.5,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.88, centerY: 0.46 },
      tag: { text: 'FLARING CHECK', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Or cause protrusion? Or flaring?' }]
    },
    {
      id: 'steel-ligature-example',
      label: 'Independent example — steel figure-eight ligature',
      stage: 5,
      at: 2.3,
      duration: 8.8,
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'STEEL LIGATURE', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Imagine how to improve engagement in the archwire sequence. For example, do some teeth need a steel ligature wire?' }]
    },
    {
      id: 'laceback-example',
      label: 'Independent example — molar-to-canine lacebacks',
      stage: 6,
      at: 2.3,
      duration: 3.3,
      camera: { preset: 'threeQuarterRight', fit: 'upperRight', margin: 0.86, centerY: 0.46 },
      tag: { text: 'LACEBACK', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Do some teeth need a laceback?' }]
    },
    {
      id: 'spacing-remains',
      label: 'Independent example — residual spacing',
      stage: 7,
      at: 2.3,
      duration: 6.2,
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'WHAT REMAINS', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Which problems may the archwire sequence not correct? For example, spacing?' }]
    },
    {
      id: 'class-three-remains',
      label: 'Independent example — Class Three relationship',
      stage: 8,
      at: 2.3,
      duration: 2.9,
      camera: { preset: 'overjet', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'CLASS THREE', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Or a Class Three relationship?' }]
    },
    {
      id: 'open-bite-may-worsen',
      label: 'Independent example — anterior open bite',
      stage: 9,
      at: 2.3,
      duration: 4.3,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'OPEN BITE', tone: 'warn' },
      lines: [{ at: 0.3, text: 'And which problems may the archwire sequence worsen?' }]
    },
    {
      id: 'what-is-next',
      label: 'After the sequence — what is the next plan?',
      stage: 7,
      at: 2.3,
      duration: 5.8,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.86, centerY: 0.46 },
      lines: [{ at: 0.3, text: 'Suppose we have finished the archwire sequence. What is the next plan?' }]
    },
    {
      id: 'extraction-option',
      label: 'Independent example — extraction spaces',
      stage: 10,
      at: 2.3,
      duration: 2.5,
      camera: { preset: 'upperOcclusal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'EXTRACTION OPTION', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Do we do extraction?' }]
    },
    {
      id: 'ipr-option',
      label: 'Independent example — lower anterior crowding for IPR',
      stage: 11,
      at: 2.3,
      duration: 2.5,
      camera: { preset: 'lowerOcclusal', fit: 'lowerAnterior', margin: 0.84, centerY: 0.46 },
      tag: { text: 'IPR OPTION', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Or IPR?' }]
    },
    {
      id: 'box-elastic-option',
      label: 'Independent example — anterior box elastics',
      stage: 12,
      at: 2.3,
      duration: 10.9,
      camera: { preset: 'frontal', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'BOX ELASTIC OPTION', tone: 'warn' },
      lines: [{ at: 0.3, text: 'Then we ask whether to use box elastics. This depends on the problems that remain after the archwire sequence, or those the sequence worsens.' }]
    },
    {
      id: 'anchorage-example',
      label: 'Independent example — mini-implant anchorage',
      stage: 13,
      at: 0.1,
      duration: 5.8,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.86, centerY: 0.46 },
      tag: { text: 'ANCHORAGE OPTION', tone: 'warn' },
      lines: [{ at: 0.3, text: 'We also consider anchorage. Do we use absolute anchorage with mini screws?' }]
    },
    {
      id: 'follow-the-force',
      label: 'Follow the force line through the roots',
      stage: 13,
      at: 0.1,
      duration: 14.2,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.86, centerY: 0.46 },
      display: { forces: true, roots: true, gingiva: 25 },
      tag: { text: 'FOLLOW THE FORCE', tone: 'right' },
      lines: [{ at: 0.3, text: 'For any force we apply, we must consider its direction and how it will affect the teeth. Imagine the teeth as sticks embedded in soil while we move them and apply force.' }]
    },
    {
      id: 'root-parallelism',
      label: 'Mini-implant case — root parallelism and root support',
      stage: 14,
      at: 0,
      duration: 11.7,
      motion: 'morph',
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.84, centerY: 0.46 },
      display: { roots: true, gingiva: 25 },
      tag: { text: 'ROOT REVIEW', tone: 'warn' },
      lines: [{ at: 0.3, text: 'In every planned movement and every force mechanic, we must think about root parallelism and root surface area, and which tooth will prevail over the rest.' }]
    },
    {
      id: 'predict-and-prevent',
      label: 'Predict the side effects of every force system',
      stage: 14,
      at: 5.7,
      duration: 16.3,
      camera: { preset: 'threeQuarterRight', fit: 'arch', margin: 0.84, centerY: 0.46 },
      display: { roots: true, forces: true, gingiva: 25 },
      tag: { text: 'PREDICT SIDE EFFECTS', tone: 'right' },
      lines: [{ at: 0.3, text: 'The most important skill we build in the clinic, case after case, is predicting the side effects of every force system, so we can prevent them or build a force system with the fewest side effects possible.' }]
    }
  ]
};
