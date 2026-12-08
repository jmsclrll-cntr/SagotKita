export const MOCK_USER = {
  name: 'James Cantre',
  email: 'cantrejames33@gmail.com',
  org: 'Computer Science',
  avatar: 1,
  language: 'Taglish',
  answerLength: 'Short',
  saveHistory: true,
  emailUpdates: false,
  suggestedFollowUps: true,
  questionsToday: 6,
  questionsLimit: 30,
  storageUsedMb: 4.2,
  storageLimitMb: 25,
}

export const MOCK_PDFS = [
  {
    id: 'pdf-1',
    name: 'sample-handbook.pdf',
    pages: 24,
    sizeLabel: '1.8 MB',
    chatsCount: 2,
    when: 'Today',
    saved: true,
    overview:
      'Employee handbook covering office hours, leave filing deadlines, sick leave credits, and reimbursement rules.',
    suggestedQuestions: [
      'Anong oras ang pasok?',
      'Ilang araw ang sick leave?',
      'Kailan dapat mag-file ng leave?',
    ],
  },
  {
    id: 'pdf-2',
    name: 'Kasaysayan-ng-Pilipinas.pdf',
    pages: 32,
    sizeLabel: '1.4 MB',
    chatsCount: 1,
    when: 'Yesterday',
    saved: true,
    overview:
      'A concise 28-chapter history of the Philippines from early barangays to modern democracy.',
    suggestedQuestions: [
      'Ano ang tatlong antas sa barangay?',
      'Buod ng Chapter 3',
      'Sino ang namumuno sa barangay?',
    ],
  },
  {
    id: 'pdf-3',
    name: 'Final-Project-CMSC309.pdf',
    pages: 19,
    sizeLabel: '1.0 MB',
    chatsCount: 1,
    when: '2 days ago',
    saved: false,
    overview:
      'Project plan for BurnIt, a webcam-based workout tracker using body landmarks and a Random Forest calorie model.',
    suggestedQuestions: [
      'What is BurnIt all about?',
      'Who are the team members?',
      'What is the project scope?',
    ],
  },
]

export const MOCK_INITIAL_MESSAGES = [
  {
    id: 'm1',
    role: 'user',
    text: 'Anong oras ang pasok?',
  },
  {
    id: 'm2',
    role: 'assistant',
    text: 'Ayon sa handbook, ang pasok ay 8:00 AM hanggang 5:00 PM, Lunes hanggang Biyernes.',
    page: 5,
    pageLabel: 'Page 5',
    quote:
      'Standard office hours run from 8:00 AM to 5:00 PM, Monday through Friday, with a one-hour lunch break.',
    followUps: ['May late policy ba?', 'Ilang araw ang leave?'],
  },
  {
    id: 'm3',
    role: 'user',
    text: 'Kailan dapat mag-file ng leave?',
  },
  {
    id: 'm4',
    role: 'assistant',
    text: 'Kailangan mag-file ng leave requests nang hindi bababa sa limang (5) working days bago ang petsa ng leave sa HR portal.',
    page: 12,
    pageLabel: 'Page 12',
    quote:
      'Employees must file leave requests at least five working days in advance through the HR portal.',
    followUps: ['Ilang araw ang sick leave?', 'Buod ng Chapter 1'],
  },
]

export const MOCK_SOURCE_PAGES = {
  5: {
    heading: 'Section 2 · Office Hours & Attendance',
    before:
      'All full-time team members observe regular weekday schedules to keep team collaboration smooth across departments.',
    highlight:
      'Standard office hours run from 8:00 AM to 5:00 PM, Monday through Friday, with a one-hour lunch break.',
    after:
      'Flexible arrival up to 30 minutes is permitted with prior notice to your immediate supervisor.',
  },
  12: {
    heading: 'Section 4 · Leave Policy',
    before:
      'Paid leave helps employees rest and manage personal commitments without disrupting ongoing team deliverables.',
    highlight:
      'Employees must file leave requests at least five working days in advance through the HR portal.',
    after:
      'Emergency or sick leave should be reported before 9:00 AM on the same day, with medical proof for absences over two days.',
  },
}

export const AVATAR_LABELS = [
  'Mangga',
  'Kalabaw',
  'Tarsier',
  'Pawikan',
  'Agila',
  'Puspin',
  'Aspin',
  'Sampaguita',
  'Araw',
  'Libro',
]
