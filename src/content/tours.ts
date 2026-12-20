// Guided screen tours. Processing Portal images are the repository's own demo-data screenshots;
// the others were supplied by the owner (19 Dec 2026). A CreativeRoots page showing a real person was left out.
export interface TourStep { file: string; title: string; text: string; w: number; h: number; source: string }

const pp: TourStep[] = [
    { file: 'pp-01-login', title: 'Sign in', text: 'Staff and students enter through separate roles. Follow the staff view first.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-02-dashboard', title: 'Operations dashboard', text: 'Review the workload before opening the student registry.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-03-students', title: 'Student registry', text: 'Find the applicant whose file needs attention. Open their workspace to review progress.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-04-student-workspace', title: 'Student workspace', text: 'Check the current stage, documents and applications together. Start with the document checklist.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-05-student-portal-preview', title: 'Student preview', text: 'Review what the applicant can see before sharing access. Internal staff notes stay separate.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-06-applications', title: 'Applications', text: 'Follow shortlisted programmes through submission. Check deadlines and remarks before the next follow-up.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-07-pending', title: 'Pending tracker', text: 'Find files waiting for action and identify who owns the next step.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-08-pending-report', title: 'Officer report', text: 'Review outstanding work by officer to decide where follow-up is needed.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-09-matchmaker', title: 'Run Match Maker', text: 'Choose the applicant and destination. Matching checks level, subject, grades, English and the application window.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-10-matchmaker-results', title: 'Read the shortlist', text: 'Compare each fit score and the rule indicators. Review uncertain requirements before shortlisting a programme.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-11-reader', title: 'Admissions Reader', text: 'Check university requirements and source pages. These records inform the matching rules.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-12-verify-docs', title: 'Verify documents', text: 'Review received files and identify missing or rejected items before using their details.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-13-ocr', title: 'OCR queue', text: 'Review document processing status and select a student to check the extracted fields.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-14-ocr-student', title: 'Check extracted values', text: 'Compare the extracted grades with the document. Reviewed profile values feed into matching.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-15-reports', title: 'Operations report', text: 'Step back from individual files to see work across the team.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-16-work-report', title: 'Daily work report', text: 'Review the day’s activity and identify follow-ups to carry forward.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-17-staff', title: 'Staff and roles', text: 'Administrators manage staff permissions and responsibility for files.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-18-officers', title: 'Processing officers', text: 'Review who handles applications before assigning student records.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-19-programs', title: 'Programme catalogue', text: 'Inspect individual programmes, deadlines and entry requirements before running a match.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-20-countries', title: 'Countries', text: 'Organise destination settings so teams can work within their assigned scope.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-21-logins', title: 'Student access', text: 'Manage applicant access separately from staff accounts.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-22-consent-templates', title: 'Consent templates', text: 'Review country-specific consent wording used for student paperwork.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-23-officer-dashboard', title: 'Officer dashboard', text: 'Switch to the officer’s perspective. The queue focuses on assigned work.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-24-officer-matchmaker', title: 'Officer matching', text: 'Review eligible programmes for an assigned student before discussing the shortlist.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-25-officer-students', title: 'Assigned students', text: 'Open a student from the officer’s own caseload.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
    { file: 'pp-26-student-portal', title: 'Student home', text: 'The applicant can follow progress, documents and applications from their own account.', w: 1440, h: 900, source: 'Repository screenshot, demo instance with fictional data' },
];

export const TOURS: Record<string, TourStep[]> = {
  'processing-portal-match-maker': pp,
  claritytrack: [
    { file: 'clarity1', title: 'Create the super admin', text: 'First run: the platform owner creates a super admin with a setup secret, then provisions companies. Each tenant only sees its own data.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
    { file: 'clarity2', title: 'Install for staff', text: 'Staff install ClarityTrack as a browser app from a company link — no app store. The page explains each browser’s steps.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
  ],
  csr: [
    { file: 'csrlogin', title: 'Administrator sign-in', text: 'The admin workspace for counsellor conversations, response insights and audit reports. Access is limited to authorised administrators.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
  ],
  'ai-resume-analyzer': [
    { file: 'resume1', title: 'Upload and choose a role', text: 'Upload a PDF or DOCX résumé and pick the target job. The sidebar walks through the six steps.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
    { file: 'resume2', title: 'Target roles', text: 'Roles come from a built-in job list, each with its own required skills.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
    { file: 'resume3', title: 'Ready to analyse', text: 'With a file and a role chosen, Analyze scores the match and lists matched and missing skills.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
  ],
  readersh: [
    { file: 'tour8', title: 'Admissions Reader sign-in', text: 'The admin portal for the requirement catalogue sits behind its own sign-in.', w: 1363, h: 936, source: 'Screenshot supplied by the owner' },
  ],
  creativeroots: [
    { file: 'roots1', title: 'Home page', text: 'A product-led home page: a rotating banner, service highlights and hot products, with WhatsApp ordering throughout.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
    { file: 'tour0', title: 'Shop all products', text: 'Customisable corporate products with prices, quantity and add-to-cart.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
    { file: 'tour1', title: 'Product detail', text: 'Gallery, price, stock state, quantity and a direct “Order on WhatsApp” action.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
    { file: 'tour2', title: 'Find a store', text: 'Office address with an embedded map, hours and directions.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
    { file: 'tour3', title: 'Track my order', text: 'Customers look up an order by reference.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
    { file: 'tour7', title: 'Service page', text: 'Corporate giveaways: a long-form service page with calls to action for quotes and WhatsApp.', w: 1348, h: 926, source: 'Screenshot supplied by the owner' },
  ],
};
