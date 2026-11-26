# **Xplorers LMS**

## **Complete Build Specification for an Offline, Gamified Learning Management System**

Product: Xplorers Academy | Organization: Test Prep Pundits LLC | Version: 1.0 | Platform: Offline-first web application

# **1. Master Build Instructions**

You are a senior full-stack software architect, EdTech engineer, UI/UX designer, and educational assessment specialist.

Build a complete, functional learning management system named **Xplorers LMS** for **Xplorers Academy**, an educational initiative of Test Prep Pundits LLC.

The LMS serves students from Pre-K through Grade 8, initially focused on Texas TEKS Mathematics.

Model its educational workflows, assessment capabilities, and gamification concepts on Wayground (formerly Quizizz), while creating an original Xplorers-branded user interface.

**Build a real, working application, not a mockup, design prototype, or collection of disconnected screens.**

### **1.1 Primary objectives**

The application must:

1. Enable teachers to manage classes, students, lessons, quizzes, homework, worksheets, and assessments.
2. Enable students to learn through interactive quests, practice questions, games, and assignments.
3. Enable parents to track their children's academic progress.
4. Reuse all existing Xplorers Academy learning assets.
5. Deliver the same activity in multiple instructional and assessment modes.
6. Support at least 20 interactive question types.
7. Track learning mastery by Texas TEKS standard.
8. Include engaging, age-appropriate game mechanics.
9. Generate meaningful academic reports.
10. Work entirely offline, without a backend server.

### **1.2 Mandatory Version 1 constraints**

| Requirement        | Implementation                                   |
| ------------------ | ------------------------------------------------ |
| Runtime            | Static HTML, CSS, and JavaScript                 |
| Backend            | None                                             |
| Database           | Browser localStorage                             |
| Internet           | Not required                                     |
| Authentication     | Local role-based PIN login                       |
| Data persistence   | Browser localStorage                             |
| Backup             | Downloadable JSON                                |
| Restore            | Import JSON                                      |
| Question storage   | JSON                                             |
| Reporting          | Local calculations                               |
| Charts             | Native SVG, Canvas, or locally bundled libraries |
| AI features        | Offline, rule-based generators                   |
| Build architecture | Modular, adapter-based                           |
| Future backend     | Firebase or Supabase                             |
| UI                 | Responsive web application                       |
| Supported users    | Teacher, Student, Parent                         |
| Hosting            | Not required                                     |
| External APIs      | None in Version 1                                |

The finished application must launch by opening `index.html` locally.

Do not depend on CDNs, remote fonts, cloud authentication, hosted images, external JavaScript, third-party AI APIs, or network calls.

Use bundled JavaScript and CSS files compatible with `file://` execution. Avoid runtime `fetch()` calls for local JSON because browser restrictions can prevent them.

Use embedded JavaScript seed-data bundles or explicit file-upload controls for importing JSON.

### **1.3 Critical offline limitation**

An offline, localStorage-only application cannot provide genuine real-time synchronization between independent student and teacher devices.

Therefore:

- Live sessions, join codes, and leaderboards must work fully within a shared local application datastore, including multiple tabs of the same browser origin where supported.
- Provide a **Local Classroom Simulation** mode that allows teacher hosting and student participation on the same device/browser.
- Generate join codes for local sessions and future backend compatibility.
- Do not imply that students on independent devices can join the same synchronized live session in Version 1.
- Use JSON export/import for manual transfer between devices.
- Architect a future backend adapter for genuine multi-device live sessions.

Similarly, PIN-based authorization, browser fullscreen checks, and local storage are not sufficient for secure high-stakes examinations or confidential production student records. Label Version 1 as a local/offline instructional application.

# **2. Existing Educational Content Integration**

## **2.1 Content inventory**

Reuse all ten existing grade folders:

```
Pre-K Texas Math/
Kindergarten Texas Math/
Grade 1 Texas Math/
Grade 2 Texas Math/
Grade 3 Texas Math/
Grade 4 Texas Math/
Grade 5 Texas Math/
Grade 6 Texas Math/
Grade 7 Texas Math/
Grade 8 Texas Math/
```

Each folder contains some or all of:

```
gradeX-teks.quest.json
worksheets.json
standalone HTML game
PDF worksheets
```

The content inventory consists of:

- 10 grade levels.
- Existing grade-specific math quests.
- Quest pages with `lesson`, `quiz`, and `boss` types.
- Eight-question quizzes.
- 88 worksheet units across all grades.
- Downloadable/printable PDF worksheets.
- Standalone grade-specific HTML games.

Do not regenerate existing content unless a source asset is missing or an instructor explicitly requests a new variation.

Preserve every imported question, correct answer, explanatory passage, unit association, and TEKS identifier.

## **2.2 Existing quest JSON format**

Each quest includes pages classified as:

```
lesson
quiz
boss
```

Each existing quiz contains exactly eight questions:

| Type            | Count |
| --------------- | ----- |
| Multiple choice | 4     |
| True/False      | 1     |
| Typed input     | 1     |
| Ordering        | 1     |
| Matching        | 1     |
| Total           | 8     |

The importer must recognize these question types and convert them to a common internal format without changing the answer keys.

For typed-input questions, supported correct answers are separated by `|`.

Example:

```
{
  "type": "typed_input",
  "acceptedAnswers": "12|twelve|12.0"
}
```

Normalize this into:

```
{
  "type": "short_text",
  "correct": {
    "acceptedAnswers": ["12", "twelve", "12.0"]
  }
}
```

Do not use `|` as a delimiter in worksheet question text or answer text.

Preserve ordering sequences and matching relationships exactly.

## **2.3 Worksheet JSON support**

Support the existing worksheet structure:

```
{
  "worksheets": [
    {
      "unit": "TEKS 8.4",
      "title": "Slope Summit",
      "objective": "Understand and calculate slope.",
      "warmup": "Find the slope between two points.",
      "sections": [
        {
          "heading": "Part A: Skill Practice",
          "problems": [
            {
              "q": "Find the slope between (1, 2) and (3, 6).",
              "a": "2"
            }
          ]
        }
      ]
    }
  ]
}
```

Support all existing worksheet sections without hardcoding their names or numbers of problems.

The LMS must be able to:

- Display worksheets interactively.
- Print worksheets without answers.
- Print separate teacher answer keys.
- Convert compatible worksheet problems into practice activities.
- Assign worksheets to classes.
- Record student responses.
- Evaluate structured answers automatically where feasible.
- Mark questions requiring teacher review.
- Track worksheet completion and scores.

Do not assume every worksheet problem can be graded automatically. Preserve the original answer and allow teacher grading.

## **2.4 Asset importer**

Build a **Content Import Manager** in the Teacher Dashboard.

Capabilities:

1. Import individual quest JSON files.
2. Import worksheet JSON files.
3. Import supported files from multiple grades.
4. Display import validation results.
5. Detect duplicate activities.
6. Show grade, unit, TEKS, lesson count, quiz count, and worksheet count.
7. Preview imported content.
8. Re-import updated content without deleting student history.
9. Maintain source references and version numbers.
10. Warn about missing PDFs or HTML games.

Use an input file picker, drag-and-drop, or a bundled data manifest.

Because folder selection and local file references vary across browsers, provide a reliable manual file-mapping fallback.

Imported JSON must be validated and normalized before entering the persistent data store.

### **Content identity and versioning**

Generate stable source IDs:

```
GRADE-UNIT-CONTENTTYPE-SOURCEID
```

Examples:

```
G8-TEKS8.4-QUIZ-Q01
G8-TEKS8.4-WORKSHEET-W01
G6-TEKS6.3-BOSS-B01
```

Assign a source revision/hash for re-import comparison.

Once an assignment has student attempts, preserve the questions used in that assignment through an immutable activity revision or question snapshot. New imports must not silently modify existing graded attempts.

### **TEKS mapping**

Use explicit TEKS metadata when present.

For worksheet labels containing multiple standards, store all relevant standards.

If source material does not specify an exact TEKS identifier, flag it as `unmapped` and provide a teacher mapping interface.

Never invent TEKS codes based solely on activity titles.

## **2.5 Standalone game integration**

Each grade must provide a **Play Grade Game** entry.

Game launcher requirements:

- Launch the existing HTML game.
- Prefer same-tab navigation, a new tab, or a safe local iframe when supported.
- Provide a return-to-LMS button.
- Show game instructions.
- Preserve the original game functionality.
- Handle missing or blocked game files gracefully.

Standalone games must not be modified unnecessarily.

If the original game provides no integration API, offer a teacher-approved manual completion record rather than pretending that the LMS can read its score.

Optional future enhancement: an event-based adapter using `postMessage` for supported games.

# **3. User Roles, Authentication, and Permissions**

## **3.1 Roles**

Implement exactly three primary user roles:

- Teacher
- Student
- Parent

A Teacher may also have organization-level access to the **School Overview** in Version 1.

| Capability              | Teacher      | Student       | Parent          |
| ----------------------- | ------------ | ------------- | --------------- |
| Create classes          | Yes          | No            | No              |
| Create student accounts | Yes          | No            | No              |
| Import curriculum       | Yes          | No            | No              |
| Create assignments      | Yes          | No            | No              |
| Host quizzes            | Yes          | No            | No              |
| Join assignments        | Preview only | Yes           | No              |
| View own progress       | N/A          | Yes           | N/A             |
| View child progress     | No           | No            | Linked children |
| View class reports      | Yes          | No            | No              |
| Grade student work      | Yes          | No            | No              |
| Send announcements      | Yes          | No            | No              |
| Read teacher messages   | Yes          | Assigned only | Linked children |
| Manage accommodations   | Yes          | No            | View only       |
| Export school data      | Yes          | No            | No              |

Apply permissions in the service/data-access layer as well as in the interface.

## **3.2 Login system**

Create a branded role-selection login screen.

Users can choose:

```
I am a Teacher
I am a Student
I am a Parent
```

### **Teacher login**

- Teacher account created during initial setup.
- Teacher chooses a four-to-eight-digit PIN.
- Teacher can change the PIN.
- Teacher can create and manage classes.
- Teacher can add students and reset their PINs.

### **Student login**

Students log in with:

- Student username or ID.
- Four-to-eight-digit PIN.

Teacher-generated PINs should be easy to use for younger children.

### **Parent login**

Parents use:

- Parent username.
- PIN.

Parents link children using a family code issued by the teacher.

Store salted PIN verification values using a locally available password-derivation mechanism where supported. Use Web Crypto PBKDF2 when available, with a documented browser-compatible fallback for local demonstration.

Never store reusable PINs in plaintext in a backup.

State clearly that local PINs protect against casual access only; they do not provide secure authentication against users with access to browser storage or exported files.

### **Family linking**

Teacher selects a student and generates a random family code.

Parent enters that code and confirms the child's identity before linking.

Support:

- Multiple children linked to one parent.
- Multiple parents linked to one student.
- Regenerating/revoking a family code.
- Teacher removal of an incorrect family association.

Use nonpredictable codes, avoid sequential student IDs as codes, and store code verification hashes.

Family-code verification occurs only against data present in the same local datastore.

# **4. Data Architecture and Exact JSON Data Model**

## **4.1 Storage adapter**

All application code must access stored data through one interface.

```
const dataAdapter = {
  initialize: async () => {},
  get: async (collection, id) => {},
  list: async (collection, filters = {}) => {},
  create: async (collection, record) => {},
  update: async (collection, id, changes) => {},
  delete: async (collection, id) => {},
  transaction: async (operations) => {},
  subscribe: (collection, callback) => () => {},
  exportAll: async () => {},
  importAll: async (snapshot, options) => {}
};
```

Implement:

```
LocalStorageAdapter
```

Define, but do not implement live services for:

```
FirebaseAdapter
SupabaseAdapter
```

Controllers, components, reporting services, and game engines must use the adapter interface rather than directly accessing localStorage.

The adapter should use a promise-based API, even though localStorage is synchronous.

Use `crypto.randomUUID()` where supported, with a collision-resistant fallback for locally generated IDs.

### **Storage design**

Use:

```
localStorage key:
xplorers_lms_v1
```

The value is one versioned JSON application snapshot.

```
{
  "schemaVersion": 1,
  "revision": 1,
  "meta": {
    "appName": "Xplorers LMS",
    "organization": "Test Prep Pundits LLC",
    "academy": "Xplorers Academy",
    "createdAt": "2026-11-01T00:00:00.000Z",
    "updatedAt": "2026-11-01T00:00:00.000Z"
  },
  "settings": {},
  "users": [],
  "classes": [],
  "enrollments": [],
  "activities": [],
  "assignments": [],
  "attempts": [],
  "responses": [],
  "mastery": [],
  "badges": [],
  "messages": [],
  "sessions": [],
  "contentSources": [],
  "familyCodes": [],
  "auditEvents": []
}
```

Each collection must have a clear schema, validation rules, and data-service functions.

Use ISO 8601 UTC timestamps for events and store `America/Chicago` as the default display timezone.

All records must maintain stable IDs.

Use soft deletion where historical assessment data must remain available.

## **4.2 Users entity**

```
{
  "id": "user_stu_001",
  "role": "student",
  "username": "explorer01",
  "displayName": "Ava Explorer",
  "pinSalt": "sample-salt",
  "pinHash": "sample-derived-hash",
  "pinAlgorithm": "PBKDF2-SHA256",
  "grade": "3",
  "schoolId": "school_001",
  "active": true,
  "avatarId": "astronaut_blue",
  "studentProfile": {
    "xp": 450,
    "level": 3,
    "currentStreak": 4,
    "longestStreak": 7,
    "lastActiveDate": "2026-11-01",
    "coins": 120
  },
  "linkedStudentIds": [],
  "preferences": {
    "theme": "space",
    "soundEnabled": true,
    "readAloud": false,
    "reducedMotion": false
  },
  "createdAt": "2026-11-01T00:00:00.000Z",
  "updatedAt": "2026-11-01T00:00:00.000Z"
}
```

Rules:

- `role` is `teacher`, `student`, or `parent`.
- Only students use `studentProfile`.
- Parent users use `linkedStudentIds`.
- Grade values are `PK`, `K`, or strings `"1"` through `"8"`.
- Teachers may have organization-level privileges stored in a separate `permissions` object.
- PIN salt/hash values above are illustrative placeholders, not valid credentials.

## **4.3 Classes entity**

```
{
  "id": "class_001",
  "schoolId": "school_001",
  "name": "Grade 3 Math Explorers",
  "grade": "3",
  "subject": "Texas Mathematics",
  "teacherId": "teacher_001",
  "academicYear": "2026-2027",
  "joinCode": "MATH3A",
  "studentIds": ["user_stu_001"],
  "status": "active",
  "color": "#6757FF",
  "createdAt": "2026-11-01T00:00:00.000Z"
}
```

Use enrollments as the authoritative membership relationship. Treat `studentIds` as a derived/cache field and keep it synchronized.

## **4.4 Enrollments entity**

```
{
  "id": "enroll_001",
  "classId": "class_001",
  "studentId": "user_stu_001",
  "status": "active",
  "joinedAt": "2026-11-01T00:00:00.000Z",
  "accommodations": {
    "extendedTimeMultiplier": 1.5,
    "readAloud": true,
    "reducedChoices": false,
    "hideLeaderboard": false,
    "largeText": false,
    "reducedMotion": false
  }
}
```

Accommodations must be configurable per student and overridable at the assignment level.

Do not expose a student's accommodations to classmates.

## **4.5 Activities entity**

An activity is reusable content independent of how it is delivered.

```
{
  "id": "activity_001",
  "revision": 1,
  "title": "Slope Summit",
  "description": "Understanding rate of change",
  "grade": "8",
  "unitId": "unit_g8_04",
  "unit": "TEKS 8.4",
  "standardIds": ["8.4B"],
  "type": "quiz",
  "sourceType": "quest",
  "sourceId": "G8-TEKS8.4-QUIZ-Q01",
  "sourceRevision": "v1",
  "difficulty": "medium",
  "estimatedMinutes": 15,
  "lessonContent": [],
  "questions": [
    {
      "id": "q_001",
      "type": "single_select",
      "stem": "Find the slope between (1, 2) and (3, 6).",
      "media": [],
      "options": [
        {"id": "a", "text": "1"},
        {"id": "b", "text": "2"},
        {"id": "c", "text": "3"},
        {"id": "d", "text": "4"}
      ],
      "correct": {
        "optionIds": ["b"]
      },
      "grading": {
        "strategy": "exact",
        "maxPoints": 1,
        "tolerance": 0
      },
      "standardIds": ["8.4B"],
      "difficulty": "easy",
      "explanation": "Slope is change in y divided by change in x.",
      "timeLimitSeconds": 45
    }
  ],
  "tags": ["slope", "coordinate geometry"],
  "status": "published",
  "createdBy": "teacher_001",
  "createdAt": "2026-11-01T00:00:00.000Z"
}
```

Valid activity types:

```
lesson
quiz
boss
worksheet
game
assessment
practice
```

Support lesson activities with zero questions and rich structured content.

Questions must have type-specific `correct` schemas and validator functions.

Do not force all question types into single-choice answer formats.

## **4.6 Assignments entity**

```
{
  "id": "assignment_001",
  "classId": "class_001",
  "activityId": "activity_001",
  "activityRevision": 1,
  "activitySnapshot": null,
  "title": "Slope Practice",
  "mode": "homework",
  "assignedBy": "teacher_001",
  "targetStudentIds": [],
  "availableAt": "2026-11-01T14:00:00.000Z",
  "dueAt": "2026-11-08T23:59:00.000Z",
  "status": "published",
  "settings": {
    "maxAttempts": 2,
    "timeLimitSeconds": 900,
    "showFeedback": "after_submit",
    "shuffleQuestions": true,
    "shuffleOptions": true,
    "allowRedemption": false,
    "leaderboardEnabled": false,
    "powerUpsEnabled": false,
    "accommodationsEnabled": true,
    "reviewAnswersAllowed": true,
    "lateSubmissionAllowed": true
  },
  "createdAt": "2026-11-01T00:00:00.000Z"
}
```

Supported modes:

```
live_teacher_paced
student_paced
homework
game
locked_test
printable
```

`targetStudentIds: []` means all active students enrolled in the class.

Keep published assignment snapshots stable if the activity is edited later.

## **4.7 Attempts entity**

```
{
  "id": "attempt_001",
  "assignmentId": "assignment_001",
  "activityId": "activity_001",
  "studentId": "user_stu_001",
  "sessionId": null,
  "attemptNumber": 1,
  "status": "completed",
  "startedAt": "2026-11-02T16:00:00.000Z",
  "submittedAt": "2026-11-02T16:12:00.000Z",
  "durationSeconds": 720,
  "rawPoints": 7,
  "maxPoints": 8,
  "percentScore": 87.5,
  "gamePoints": 920,
  "xpEarned": 35,
  "completedQuestionIds": [
    "q_001"
  ],
  "late": false,
  "gradedAt": "2026-11-02T16:12:00.000Z",
  "gradingStatus": "complete"
}
```

Attempt statuses:

```
not_started
in_progress
submitted
needs_review
completed
abandoned
```

Do not count incomplete or ungraded responses as incorrect in official mastery calculations.

## **4.8 Responses entity**

```
{
  "id": "response_001",
  "attemptId": "attempt_001",
  "questionId": "q_001",
  "studentId": "user_stu_001",
  "answer": {
    "optionIds": ["b"]
  },
  "isCorrect": true,
  "pointsEarned": 1,
  "maxPoints": 1,
  "responseTimeMs": 12500,
  "hintsUsed": 0,
  "redemption": false,
  "reviewStatus": "auto_graded",
  "teacherFeedback": "",
  "answeredAt": "2026-11-02T16:02:00.000Z"
}
```

Use a separate response record for redemption attempts, linked to the original answer, rather than overwriting the original result.

## **4.9 Mastery entity**

```
{
  "id": "mastery_001",
  "studentId": "user_stu_001",
  "standardId": "8.4B",
  "grade": "8",
  "unitId": "unit_g8_04",
  "scoredPoints": 18,
  "possiblePoints": 24,
  "accuracy": 75,
  "masteryScore": 75,
  "masteryLevel": "developing",
  "evidenceQuestionCount": 24,
  "evidenceAttemptCount": 3,
  "provisional": false,
  "lastPracticedAt": "2026-11-02T16:12:00.000Z",
  "updatedAt": "2026-11-02T16:12:00.000Z"
}
```

Mastery is a calculated view/cache derived from graded responses, not an independent source of truth.

Recalculate after grading changes, assignment corrections, or imported history updates.

## **4.10 Badges entity**

```
{
  "id": "badge_award_001",
  "studentId": "user_stu_001",
  "badgeKey": "streak_5",
  "name": "Five-Day Explorer",
  "description": "Practice on five consecutive days.",
  "icon": "flame",
  "category": "consistency",
  "xpReward": 50,
  "earnedAt": "2026-11-05T18:00:00.000Z"
}
```

Provide predefined badge definitions in application configuration.

Prevent duplicate awards for one-time achievements.

## **4.11 Messages entity**

```
{
  "id": "message_001",
  "type": "announcement",
  "classId": "class_001",
  "senderId": "teacher_001",
  "recipientIds": [],
  "title": "Math Quest Challenge",
  "body": "Complete this week's slope practice.",
  "createdAt": "2026-11-02T00:00:00.000Z",
  "readByUserIds": [],
  "status": "published"
}
```

Message types:

```
announcement
teacher_message
parent_message
assignment_reminder
achievement_notification
```

Version 1 messages are local in-app records.

They are not automatically delivered to other devices and must never be described as sent emails, SMS, or push notifications.

## **4.12 Additional entities**

Implement these additional collections.

| Entity           | Required fields                                                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessions`       | `id`, `assignmentId`, `hostTeacherId`, `joinCode`, `status`, `participantIds`, `currentQuestionIndex`, `questionStartedAt`, `leaderboard`, `createdAt`, `endedAt` |
| `contentSources` | `id`, `grade`, `sourceType`, `filename`, `sourceHash`, `importedAt`, `activityIds`, `assetReferences`, `validationStatus`                                         |
| `familyCodes`    | `id`, `studentIds`, `codeHash`, `createdBy`, `createdAt`, `expiresAt`, `revokedAt`, `usedByParentIds`                                                             |
| `auditEvents`    | `id`, `actorId`, `action`, `entityType`, `entityId`, `timestamp`, `details`                                                                                       |

Define application settings for organization name, logo, timezone, school year, XP rules, level thresholds, mastery thresholds, privacy preferences, and badge definitions.

### **Data integrity rules**

Enforce:

- Unique IDs per collection.
- No duplicate active enrollment per student/class.
- No attempts for nonexistent assignments.
- No responses without an attempt.
- No parent access to unrelated children.
- No teacher access to classes they do not own unless explicitly granted school-level access.
- No silent overwrite of student assessment history.
- No activity revision mismatch during grading.
- No assignment modification that invalidates previous scores.

Use schema validation on every import and write.

# **5. Instructional Delivery Modes**

A core Xplorers LMS requirement is **create once, deliver in multiple modes**.

The teacher must be able to select an existing activity and choose an instructional mode without recreating the questions.

| Mode               | Behavior                                      | Grade recorded                 | Leaderboard   |
| ------------------ | --------------------------------------------- | ------------------------------ | ------------- |
| Live teacher-paced | Teacher advances questions for the group      | Yes                            | Optional      |
| Student self-paced | Student progresses independently              | Yes                            | Optional      |
| Homework           | Assigned with availability and due dates      | Yes                            | No by default |
| Game mode          | Engaging presentation, avatars, XP, power-ups | Yes, based on original answers | Yes           |
| Locked test        | Assessment-focused, restricted UI             | Yes                            | No            |
| Printable paper    | Paper worksheet or test with answer key       | Manual entry/import            | No            |

## **5.1 Live teacher-paced mode**

Teacher interface:

- Select activity.
- Configure timing and feedback.
- Generate a six-character join code.
- Start a lobby.
- Display participant avatars.
- Open the first question.
- Show response progress.
- End or skip a question.
- Reveal the correct answer and explanation.
- Display leaderboard.
- Advance to the next question.
- End session and show summary.

Session state machine:

```
created
   |
   v
lobby
   |
   v
question_open
   |
   v
question_closed
   |
   v
feedback
   |
   v
leaderboard
   |
   v
next_question or completed
```

Teacher controls the transition between questions.

Provide pause, resume, and end-session controls.

For Version 1, participant interaction occurs in Local Classroom Simulation using shared local storage. Multiple browser tabs can synchronize through the `storage` event when available, with active-tab refresh fallbacks.

Do not represent this as a network-based multiplayer system.

## **5.2 Student self-paced mode**

Students control advancement.

Features:

- Question navigation.
- Progress indicator.
- Optional timer.
- Autosave after each answer.
- Resume incomplete attempts.
- Feedback according to assignment settings.
- Final results.
- Review missed questions.

## **5.3 Homework mode**

Teacher can configure:

- Assigned date.
- Availability date.
- Due date and time.
- Attempt limit.
- Late submission permissions.
- Retake rules.
- Feedback timing.
- Accommodations.
- Student targeting.

Student dashboard must display:

```
Due Today
Due This Week
Overdue
Completed
```

Use local device time and the configured timezone.

Flag that due-date enforcement is device-based in offline mode and is not tamper-proof.

## **5.4 Game mode**

Include:

- Avatars.
- Animated correct-answer feedback.
- Leaderboards.
- Answer streaks.
- XP.
- Coins.
- Power-ups.
- Victory screens.
- Redemption round.
- Optional educational memes.
- Sound effects.
- Confetti and celebrations.
- Grade-appropriate presentation.

All game elements must have reduced-motion and sound-off settings.

## **5.5 Locked test mode**

Provide a focused assessment screen.

Features:

- Fullscreen request where supported.
- Hide sidebar and navigation.
- Countdown timer.
- Question navigation according to teacher policy.
- Disable answer explanations until permitted.
- Detect tab visibility changes where possible.
- Log fullscreen exits and window-blur events.
- Warn before accidental exit.
- Automatic final submission when the configured timer expires while the test remains running.
- Save responses immediately.

Do not claim that the browser can reliably block switching apps, screenshots, developer tools, external devices, or operating-system controls.

Display a disclaimer that test controls are best-effort classroom measures, not a secure lockdown browser.

## **5.6 Printable paper mode**

Generate a clean print layout for quizzes, assessments, and worksheets.

Provide:

- Student name field.
- Date.
- Class.
- Grade.
- Title.
- Instructions.
- Questions.
- Answer spaces.
- Optional points.
- Separate teacher answer key.
- Optional teacher score-entry sheet.

Use `window.print()` and dedicated print CSS.

Allow browser Print to PDF.

# **6. Question Library and 20+ Question Types**

## **6.1 Unified question renderer**

Build a reusable Question Player driven by the canonical question schema.

Every question must support:

- Question ID.
- Prompt or stimulus.
- Type.
- Grade.
- Unit.
- TEKS identifier.
- Difficulty.
- Response schema.
- Grading strategy.
- Maximum points.
- Correct answer.
- Explanation.
- Optional media.
- Optional time limit.
- Accessibility metadata.

## **6.2 Required supported question types**

Implement at least the following 25 types.

| #  | Question type                | Interaction                          |
| -- | ---------------------------- | ------------------------------------ |
| 1  | Single-select MCQ            | Select one option                    |
| 2  | Multiple-select MCQ          | Select multiple options              |
| 3  | True/False                   | Two-choice response                  |
| 4  | Short text                   | Typed answer                         |
| 5  | Numeric response             | Enter numeric value                  |
| 6  | Fill in the blank            | Complete missing text                |
| 7  | Multiple blanks              | Complete several fields              |
| 8  | Dropdown cloze               | Choose answers inside a passage      |
| 9  | Ordering                     | Arrange items                        |
| 10 | Matching                     | Connect corresponding items          |
| 11 | Categorization               | Sort items into categories           |
| 12 | Drag-and-drop labels         | Place labels on a diagram            |
| 13 | Hot text                     | Select words or phrases              |
| 14 | Sentence highlighting        | Highlight specified statements       |
| 15 | Table/grid selection         | Select cells                         |
| 16 | Two-part question            | Answer Part A and Part B             |
| 17 | Number line                  | Select a point or interval           |
| 18 | Coordinate plotting          | Plot a point                         |
| 19 | Graphing a line              | Plot two points or a line            |
| 20 | Equation response            | Enter an algebraic equation          |
| 21 | Fraction response            | Enter numerator and denominator      |
| 22 | Geometry measurement         | Enter length, angle, area, or volume |
| 23 | Image hotspot                | Click a region                       |
| 24 | Extended written response    | Teacher-scored explanation           |
| 25 | Drawing/constructed response | Canvas input and teacher scoring     |

For graphics and math, use offline SVG, Canvas, and locally bundled math rendering components where appropriate.

Graphing, number lines, fractions, and coordinate interactions must support touchscreens and keyboard-accessible alternatives.

Support negative coordinates, decimal values, fractions, and exact answers.

Do not rely on images for problems that can be presented accessibly as text.

## **6.3 Question authoring**

Teachers must be able to:

- Create questions.
- Edit questions.
- Duplicate questions.
- Tag TEKS standards.
- Set grade and difficulty.
- Configure scoring.
- Add explanations.
- Preview as a student.
- Save to the library.
- Reuse across assignments.

Library filters:

```
Grade
TEKS Standard
Unit
Question Type
Difficulty
Source
Activity Type
Keyword
```

Provide a preview panel and an **Add to Activity** action.

Teachers must be able to create custom quizzes by combining existing questions.

# **7. Quiz Player and Scoring Engine**

## **7.1 General scoring**

Each question stores `maxPoints`.

Scored responses use:

\\[ \text{Question Score} = \frac{\text{Points Earned}}{\text{Maximum Points}}\times100 \\]

Activity scores use:

\\[ \text{Activity Accuracy} = \frac{\sum \text{Points Earned}} {\sum \text{Maximum Points}}\times100 \\]

Only graded questions contribute to the denominator of a provisional score. An attempt is final only after required teacher grading is complete.

Default question weight is one point.

Teachers can specify higher weights for composite or challenging questions.

## **7.2 Scoring rules by type**

| Type                 | Scoring rule                                                                      |
| -------------------- | --------------------------------------------------------------------------------- |
| Single-select        | Exact answer only                                                                 |
| Multiple-select      | Exact by default; optional partial credit                                         |
| True/False           | Exact                                                                             |
| Short text           | Match normalized accepted answers                                                 |
| Numeric              | Exact or configured tolerance                                                     |
| Fill blank           | Normalize then compare                                                            |
| Multiple blanks      | Proportion of correct blanks                                                      |
| Dropdown cloze       | Proportion correct                                                                |
| Ordering             | Proportion of correct adjacent pairs; one-item sequences require special handling |
| Matching             | Proportion correct pairs                                                          |
| Categorization       | Proportion correctly categorized                                                  |
| Drag labels          | Proportion correctly placed                                                       |
| Hot text             | Exact or configured partial selection                                             |
| Table/grid           | Correct cells with optional partial credit                                        |
| Two-part             | Each part weighted independently                                                  |
| Number line          | Exact coordinate/interval with tolerance                                          |
| Coordinate plot      | Compare x/y within configured tolerance                                           |
| Line graph           | Compare equivalent line parameters                                                |
| Equation             | Normalized mathematical equivalence where supported                               |
| Fraction             | Compare reduced rational values                                                   |
| Geometry measurement | Numeric tolerance and units policy                                                |
| Image hotspot        | Check defined region                                                              |
| Written response     | Teacher-scored rubric                                                             |
| Drawing response     | Teacher-scored rubric                                                             |

Do not use unsafe `eval()` or arbitrary execution to grade mathematical expressions.

For equation equivalence, use a safe, locally bundled parser or carefully constrained symbolic/numeric equivalence logic. If equivalence cannot be established reliably, queue the response for manual review.

### **Answer normalization**

Apply type-specific normalization:

- Trim leading/trailing whitespace.
- Support case-insensitive text matching where appropriate.
- Normalize repeated spaces.
- Normalize equivalent fractions.
- Support signed numbers.
- Handle decimals with configured tolerance.
- Accept authorized alternative expressions.
- Recognize explicitly defined units.
- Avoid broad normalization that changes mathematical meaning.

## **7.3 Timer rules**

Support:

- Per-question timer.
- Whole-activity timer.
- Untimed practice.
- Teacher-configured time limits.

Effective duration:

\\[ T\_{\text{effective}} = T\_{\text{base}}\times M\_{\text{accommodation}} \\]

For example, a 60-second base time with a 1.5 multiplier gives 90 seconds.

Do not apply extended-time multipliers twice.

Record time separately from academic accuracy.

Do not reduce academic mastery scores because a student takes longer, unless the activity explicitly uses a speed-based scoring rubric.

## **7.4 Redemption round**

After a game or eligible practice activity:

1. Identify incorrectly answered questions.
2. Select eligible questions.
3. Present them again.
4. Let students retry.
5. Show explanations.
6. Award recovery XP when correct.

Default rule:

- First attempt determines official assignment accuracy.
- Redemption earns practice XP and optional game bonus points.
- Redemption does not overwrite the initial response.
- Redemption responses are distinguishable in reports.
- Redemption is disabled by default for locked tests.

This prevents game incentives from distorting academic mastery calculations.

## **7.5 Feedback engine**

Correct answer:

```
Awesome! You solved it!
+10 XP
```

Incorrect answer:

```
Great effort, Explorer!
Let's learn a new strategy.
```

Provide:

- Correct answer.
- Explanation.
- Worked example when available.
- Related lesson link.
- Retry option if permitted.

Allow teacher configuration of when feedback appears:

```
immediate
after_question
after_submit
after_due_date
never
```

# **8. Gamification System**

## **8.1 Explorer XP**

Implement a configurable XP system.

Default awards:

| Event                     | XP |
| ------------------------- | -- |
| Correct first answer      | 10 |
| Complete a lesson         | 15 |
| Complete a quiz           | 20 |
| Complete a worksheet      | 20 |
| Complete a boss challenge | 40 |
| Earn a mastery level      | 50 |
| Correct redemption answer | 5  |
| Daily practice bonus      | 10 |

XP is an engagement metric, not an academic grade.

Use idempotent reward issuance so refreshes, re-imports, and repeated submissions do not issue duplicate XP.

## **8.2 Levels**

Use cumulative XP thresholds:

```
Level 1: 0 XP
Level 2: 100 XP
Level 3: 250 XP
Level 4: 500 XP
Level 5: 900 XP
Level 6: 1400 XP
Level 7: 2000 XP
Level 8: 2800 XP
Level 9: 3800 XP
Level 10: 5000 XP
```

After Level 10, calculate subsequent levels using a documented increasing threshold function.

## **8.3 Explorer badges**

Seed these badges:

- First Quest
- Five-Day Explorer
- Ten-Day Explorer
- Math Pathfinder
- Fraction Master
- Geometry Guardian
- Algebra Adventurer
- Worksheet Warrior
- Perfect Quiz
- Boss Challenger
- Boss Conqueror
- TEKS Master
- Comeback Champion
- Consistency Star
- Grade Explorer

Every badge needs:

- Name.
- Icon.
- Description.
- Unlock criteria.
- XP award.
- Award timestamp.

## **8.4 Avatars**

Provide original space-themed avatars:

- Astronaut Explorer
- Rocket Ranger
- Moon Rover
- Star Captain
- Galaxy Fox
- Cosmic Owl
- Space Robot
- Planet Guardian

Use bundled SVG illustrations or CSS assets.

No internet-hosted images.

## **8.5 Power-ups**

Implement configurable power-ups:

1. 50/50: Remove incorrect MCQ options.
2. Extra Time: Add time.
3. Second Chance: Allow one retry.
4. Hint Boost: Display a hint.
5. XP Booster: Increase game XP.
6. Shield: Protect a game streak after one wrong answer.

Rules:

- Power-ups must respect reduced-choice accommodations.
- Power-ups must not alter official mastery scoring.
- Disable or constrain power-ups in formal assessments.
- Log power-up usage.
- Prevent repeat use beyond configured limits.

## **8.6 Leaderboards**

Support:

- Live session leaderboard.
- Class leaderboard.
- Personal-best board.

Live game ranking may use:

\\[ \text{Game Points} = \text{Correctness Points} + \text{Speed Bonus} + \text{Streak Bonus} \\]

Define:

- Correctness points: 100 per fully correct item, proportionate for partial credit.
- Speed bonus: 0–50 for correct answers based on remaining allowed time.
- Streak bonus: 10 points for each consecutive correct answer, capped at 50 per question.

Accommodations must not unfairly penalize students based on extended time or accessibility settings.

Offer a correctness-only leaderboard option.

Respect `hideLeaderboard` accommodations and teacher privacy settings. Allow anonymous avatar display or private personal rank.

# **9. Teacher Dashboard**

Build a comprehensive Teacher Portal with a left sidebar.

## **9.1 Sidebar navigation**

```
Dashboard
My Classes
Students
Content Library
Lessons & Quests
Assignments
Live Sessions
Gradebook
TEKS Mastery
Reports & Analytics
Worksheets
Messages
Content Import
Settings
```

## **9.2 Dashboard overview**

Top summary cards:

- Total students.
- Active classes.
- Assignments due.
- Average class accuracy.
- TEKS standards mastered.
- Students needing support.

Provide:

- Performance trend chart.
- Recent submissions.
- Upcoming assignments.
- Recent achievements.
- Teacher action items.
- Quick-create assignment button.

## **9.3 Class management**

Teacher can:

- Create a class.
- Edit class details.
- Select grade.
- Add students.
- Remove/archive students.
- Assign existing students to multiple classes.
- View roster.
- Manage individual accommodations.
- Reset PINs.
- Generate family codes.
- Open class reports.

Class page tabs:

```
Overview
Roster
Assignments
Gradebook
Mastery
Announcements
```

## **9.4 Assignment creation wizard**

1. **Select Content** — Choose quest quiz, boss challenge, worksheet, lesson, game, or custom activity.
2. **Select Students** — Entire class or specific students.
3. **Choose Mode** — Live, self-paced, homework, game, locked test, or printable.
4. **Configure Settings** — Availability, due date, attempts, timer, feedback, shuffling, accommodations, leaderboard, and power-ups.
5. **Preview and Publish** — Show student preview and an assignment confirmation summary.

Support draft, publish, close, duplicate, and archive actions.

## **9.5 Live host screen**

A dedicated presentation interface must display:

- Activity title.
- Session join code.
- Participant count.
- Current question.
- Timer.
- Response count.
- Answer distribution.
- Leaderboard.
- Reveal-answer button.
- Next-question button.
- Pause/resume button.
- End-session button.

Use large typography suitable for classroom projection.

## **9.6 Gradebook**

Provide a spreadsheet-style view.

Rows: students.

Columns: assignments.

Cells: percentage score, completion state, or not-started indicator.

Include:

- Filter by class.
- Filter by date.
- Filter by mode.
- View attempt history.
- Manually score responses.
- Regrade responses.
- Add private teacher notes.
- Export CSV.
- Print gradebook.

Support gradebook policies:

```
latest_attempt
highest_attempt
first_attempt
average_attempts
```

Default: highest completed attempt.

Store all attempts regardless of the displayed grade policy.

## **9.7 TEKS mastery heatmap**

Create a color-coded student-by-standard matrix.

80–100%

&#x20;Mastered

60–79%

&#x20;Developing

0–59%

&#x20;Needs Help

Use a distinct neutral state for insufficient/no evidence.

Features:

- Sort by TEKS.
- Sort by student.
- Identify class weaknesses.
- Drill into contributing questions.
- Assign targeted practice.
- Compare recent performance against historical performance.
- Export CSV.
- Print heatmap.

Do not rely on color alone; display numeric percentages or text status for accessibility.

## **9.8 Student drill-down**

Show:

- Student profile.
- Grade and classes.
- Activity history.
- Accuracy trend.
- TEKS mastery.
- Assignment completion.
- Frequently missed skills.
- Time spent.
- XP and badges.
- Practice recommendations.
- Accommodations.
- Teacher notes.

## **9.9 School Overview**

Provide an organization-level dashboard.

For Version 1, aggregate available local classes.

Show:

- Total classes.
- Total students.
- Grade distribution.
- Assignment completion.
- Performance by grade.
- TEKS mastery by grade.
- Students needing intervention.

The interface should be ready for multi-school expansion, but must not fabricate unavailable schoolwide information.

# **10. Student Dashboard**

Create a visually engaging **Explorer Mission Control**.

## **10.1 Student navigation**

```
Mission Control
My Quests
Assignments
Practice
Worksheets
Play Games
My Progress
Badges & Rewards
My Avatar
```

## **10.2 Home dashboard**

Display:

- Personalized welcome.
- Avatar.
- XP.
- Level.
- Current streak.
- Today's missions.
- Assignments due soon.
- Continue learning.
- Quest completion.
- Recently earned badges.

Suggested copy:

> Welcome back, Explorer! Your next math adventure is ready.

## **10.3 Assignment management**

Use tabs:

```
To Do
In Progress
Completed
Overdue
```

Assignment cards display:

- Title.
- Grade.
- TEKS unit.
- Activity mode.
- Due date.
- Estimated duration.
- Completion status.
- Start/resume button.

## **10.4 Join code**

Provide a prominent **Enter Join Code** field.

Validate:

- Code format.
- Session existence.
- Session state.
- Student eligibility.
- Duplicate participation.
- Assignment permissions.

In offline mode, only discover sessions available in the current local datastore.

## **10.5 Quest explorer**

Display the curriculum as a galaxy map.

Example structure:

```
Grade 8 Galaxy
    |
    +-- Real Number Realm
    |
    +-- Transformation Tower
    |
    +-- Slope Summit
    |
    +-- Function Factory
    |
    +-- Volume Volcano
    |
    +-- Additional Imported Units
```

The actual unit sequence and titles must come from the imported content, not a hardcoded Grade 8 list.

Each unit displays:

- Unit title.
- TEKS standards.
- Lessons.
- Quiz checkpoints.
- Boss challenge.
- Worksheet practice.
- Progress percentage.
- Completion state.

Use optional teacher-configurable progression locks.

## **10.6 Worksheet practice**

Students can:

1. Select a worksheet.
2. Review its objective.
3. Complete the warmup.
4. Solve practice sections.
5. Save progress.
6. Submit answers.
7. Review graded results.
8. Retry when permitted.

Provide a clear distinction between auto-graded and teacher-reviewed problems.

## **10.7 Student progress**

Display:

- Completed quests.
- Units completed.
- Average academic accuracy.
- TEKS mastered.
- Strengths.
- Areas for improvement.
- XP history.
- Badge collection.
- Personal achievements.

Student progress charts should prioritize learning growth over competitive ranking.

# **11. Parent Dashboard**

Create a dedicated **Parent Learning Portal**.

## **11.1 Parent navigation**

```
Overview
My Children
Learning Progress
TEKS Mastery
Assignments
Recent Activity
Teacher Messages
Weekly Report
```

## **11.2 Child switcher**

Parents with multiple linked children must be able to switch profiles.

Display the current child's:

- Name.
- Grade.
- Class.
- Avatar.
- Teacher.

Do not show unrelated children.

## **11.3 Parent overview**

Summary cards:

- Assignments completed.
- Assignments pending.
- Average accuracy.
- TEKS mastered.
- Current learning streak.

Include a clear, parent-friendly progress summary.

Example:

> Ava has mastered 8 of the 12 TEKS standards she has practiced with sufficient evidence. She is improving in multiplication and may benefit from more fraction practice.

Generate these summaries deterministically from actual assessment records.

Do not invent learning achievements.

## **11.4 TEKS mastery report**

Show for each standard:

- TEKS code.
- Skill description.
- Mastery score.
- Status.
- Last practiced date.
- Recommended next activity.

Make the explanation understandable without requiring parents to know TEKS terminology.

## **11.5 Recent activity**

Display:

- Completed lessons.
- Quiz submissions.
- Worksheet scores.
- Badges.
- Practice attempts.
- Teacher-reviewed activities.

## **11.6 Upcoming work**

Show:

- Assignment name.
- Teacher.
- Due date.
- Completion state.

Allow local sorting by due date.

## **11.7 Teacher messages**

Parents can read:

- Class announcements.
- Individual teacher messages.
- Assignment reminders.

Parent-to-teacher draft messages may be saved locally, but do not imply external delivery.

## **11.8 Printable weekly report**

Generate a print-ready weekly learning summary including:

```
Xplorers Academy
Weekly Learning Report

Student:
Grade:
Week:

Assignments Completed:
Average Accuracy:
TEKS Mastered:
Areas for Improvement:
Learning Streak:
Badges Earned:
Recommended Practice:
Teacher Comments:
```

Use configurable date boundaries and include only data available in the local datastore.

Offer **Print / Save as PDF** through the browser.

# **12. Reporting and Analytics Engine**

Build reusable analytics services rather than calculating metrics independently inside UI components.

All reports must use the same canonical formulas.

## **12.1 Academic accuracy**

\\[ \text{Accuracy \\%} = \frac{\text{Total Earned Points}} {\text{Total Possible Points}}\times100 \\]

Only finalized, graded eligible responses count.

For multiple attempts, use the report's documented attempt policy. Default official reports use the highest completed attempt per assignment.

## **12.2 TEKS mastery**

For each student and TEKS standard:

\\[ \text{Mastery Score} = \frac{\sum \text{Earned Standard-Attributed Points}} {\sum \text{Possible Standard-Attributed Points}} \times100 \\]

When a question maps to multiple standards, assign equal fractional evidence weight unless the teacher specifies explicit weights.

Avoid counting the full question weight independently for every standard in aggregate reports.

### **Mastery thresholds**

| Score     | Status     | Action                      |
| --------- | ---------- | --------------------------- |
| Below 60% | Needs Help | Recommend intervention      |
| 60–79.99% | Developing | Recommend targeted practice |
| 80–100%   | Mastered   | Offer advanced challenges   |

These thresholds are configurable.

For reliable mastery reporting, require a default minimum of:

- Five graded question-equivalents.
- Evidence from at least two separate attempts.

Until sufficient evidence exists, display the current percentage as **Provisional** rather than declaring mastery.

Use all eligible selected attempts for the configured mastery calculation, rather than treating the gradebook's best score as the only evidence.

## **12.3 Assignment completion**

\\[ \text{Completion Rate \\%} = \frac{\text{Students with Completed Attempts}} {\text{Students Assigned}} \times100 \\]

## **12.4 Unit progress**

\\[ \text{Unit Progress \\%} = \frac{\text{Required Activities Completed}} {\text{Total Required Activities}} \times100 \\]

Exclude optional activities from the denominator unless the teacher marks them as required.

## **12.5 Class average**

\\[ \text{Class Average \\%} = \frac{\sum \text{Individual Student Accuracy}} {\text{Number of Students with Graded Results}} \\]

Exclude students without eligible graded evidence rather than treating missing results as zero.

## **12.6 Improvement**

\\[ \text{Improvement (percentage points)} = \text{Recent Accuracy} - \text{Earlier Accuracy} \\]

Use comparable activity/standard selections and show the sample sizes for each period.

Do not label differences in percentage points as percent growth.

## **12.7 Time on task**

Track active question and activity duration using timestamps and pause states.

Do not count long inactive browser periods as verified productive study time.

## **12.8 Required reports**

| Report               | Scope                            |
| -------------------- | -------------------------------- |
| Student Progress     | Individual student               |
| Class Performance    | Class                            |
| TEKS Mastery         | Student/class                    |
| Assignment Results   | Assignment                       |
| Question Analysis    | Question/distractor              |
| Worksheet Progress   | Student/class                    |
| Grade Comparison     | School                           |
| Engagement           | XP, streaks, participation       |
| Parent Weekly Report | Child                            |
| Intervention List    | Students below mastery threshold |

### **Question analysis**

Include:

- Number of students who answered.
- Percentage correct.
- Average response time.
- Option selection counts.
- Common incorrect answers.
- TEKS alignment.
- Difficulty.
- Discrimination indicator, if statistically meaningful with sufficient data.

Do not present advanced psychometric statistics as reliable when sample sizes are too small.

## **12.9 CSV export**

Allow CSV export of:

- Roster.
- Gradebook.
- Assignment results.
- TEKS mastery.
- Student progress.
- Question performance.
- Attendance/participation.
- Worksheet completion.

Use valid CSV quoting, UTF-8, and protection against spreadsheet formula injection.

# **13. Offline AI-Style Generators**

Create a **Smart Content Studio**.

The generators are deterministic or seeded, template-based engines operating without internet access.

Do not call OpenAI, Gemini, Claude, or any remote API.

Do not label template-generated output as independently verified AI.

## **13.1 Question generator**

Teacher selects:

```
Grade
TEKS Standard
Topic
Difficulty
Question Type
Number of Questions
```

Generate original, parameterized questions using validated templates.

Initial generator families:

1. Addition and subtraction.
2. Multiplication and division.
3. Fractions and mixed numbers.
4. Decimals and percentages.
5. Ratios and proportions.
6. Algebraic equations.
7. Coordinate geometry.
8. Slope.
9. Area and perimeter.
10. Geometry and volume.
11. Statistics and probability.
12. Real numbers.

Each template must include:

- Variable generation rules.
- Constraints.
- Correct answer function.
- Distractor generation.
- Explanation generation.
- TEKS metadata.
- Validation tests.

Example:

```
function generateSlopeQuestion(seed) {
  const rng = createSeededRng(seed);

  const slope = randomInt(rng, -5, 5);
  const x1 = randomInt(rng, -8, 8);
  const y1 = randomInt(rng, -8, 8);
  const dx = randomNonZeroInt(rng, -5, 5);

  const x2 = x1 + dx;
  const y2 = y1 + slope * dx;

  return {
    stem: `Find the slope between (${x1}, ${y1}) and (${x2}, ${y2}).`,
    answer: slope,
    explanation: `Slope = (${y2} - ${y1}) / (${x2} - ${x1}) = ${slope}.`
  };
}
```

Validate generated answers automatically.

If the user requests an unsupported TEKS topic, display an unsupported-template message rather than generating unrelated questions.

## **13.2 Worksheet generator**

Generate:

- Warmup.
- Skill practice.
- Word problems.
- Challenge questions.
- Separate answer key.

Support the Xplorers worksheet JSON schema.

Provide an option for Texas/Houston-themed word problems.

## **13.3 Quiz generator**

Allow teachers to assemble a quiz automatically from:

- Existing library questions.
- Selected TEKS standards.
- Difficulty distribution.
- Required question types.
- Number of questions.

Check for duplicates and insufficient question availability.

## **13.4 Practice recommendation engine**

Based on actual TEKS mastery:

```
Needs Help -> foundational practice
Developing -> targeted reinforcement
Mastered -> advanced challenge
```

Recommend existing imported lessons and worksheets before creating new questions.

## **13.5 Parent summary generator**

Use controlled templates and report data.

Example:

```
{Student} completed {count} activities this week.

Strongest area: {standard}

Suggested practice: {unit}
```

Never fabricate scores or teacher comments.

# **14. UI/UX and Visual Design**

## **14.1 Design direction**

Create a distinctive dark-space interface matching the Xplorers Academy hub.

Theme:

**Explore. Learn. Conquer.**

Suggested visual palette:

| Element               | Color     |
| --------------------- | --------- |
| Deep space background | `#0B1026` |
| Secondary surface     | `#151D3B` |
| Purple                | `#7456FF` |
| Electric blue         | `#35B9FF` |
| Cosmic orange         | `#FFAA36` |
| Success green         | `#35D69A` |
| Primary text          | `#F7F9FF` |
| Secondary text        | `#AEB8D6` |

Create theme tokens as CSS custom properties.

Support dark mode as the default.

Offer an accessible high-contrast mode and optional light mode.

## **14.2 Visual examples**

MISSION CONTROL

### **Hello, Explorer!**

Explorer Level

# **LVL 5**

XP

### **920**

Streak

### **5&#x20;**

Student Mission Control

TEACHER PORTAL

### **Class Insights**

Students

### **24**

Accuracy

### **84%**

Assignments

### **12**

Mastered

### **18**

Mastery by TEKS

Class performance preview

Teacher Dashboard

PARENT PORTAL

### **Learning Journey**

Student Progress

Math Explorer

Assignments Completed

Mastery

80%

Weekly Report

Parent Dashboard

Illustrative visual direction only. Values shown are mockups, not actual LMS data.

## **14.3 Teacher interface**

Use a clean, professional dashboard.

Prioritize:

- Dense but readable data.
- Clear information hierarchy.
- Fast navigation.
- Filterable tables.
- Modals/drawers for editing.
- Accessible data visualizations.

## **14.4 Student interface**

Use:

- Space-themed backgrounds.
- Friendly illustrations.
- Large touch targets.
- Game cards.
- Progress rings.
- Animated rewards.
- Short instructions.
- Minimal reading requirements for younger grades.

Adapt interface complexity by age.

Pre-K and Kindergarten should use larger fonts, fewer buttons, and more audio-friendly instructions than Grades 6–8.

## **14.5 Accessibility**

Target WCAG 2.2 AA wherever practical.

Required:

- Keyboard navigation.
- Clear focus indicators.
- Sufficient text contrast.
- Screen reader labels.
- Semantic form controls.
- Read-aloud support.
- Font size adjustment.
- Reduced-motion support.
- Timer accommodations.
- Alternative interactions for drag-and-drop.
- Accessible chart summaries.
- Color-independent status indicators.
- No essential information conveyed only through animation or sound.

Read-aloud may use the browser's locally available speech synthesis voices. If unavailable, provide text-based alternatives and a clear unsupported-voice state.

Never require an internet voice service.

# **15. Application Navigation and Screen Inventory**

Implement all core screens.

## **Public and authentication**

1. Welcome/role-selection page.
2. Teacher login.
3. Student login.
4. Parent login.
5. Initial setup.
6. Local account switcher.
7. Join-code entry.

## **Teacher**

8. Dashboard.
9. Class list.
10. Class detail.
11. Student roster.
12. Student profile.
13. Content library.
14. Lesson/quest preview.
15. Question editor.
16. Activity editor.
17. Assignment wizard.
18. Assignment detail.
19. Live session lobby.
20. Live host screen.
21. Gradebook.
22. TEKS mastery heatmap.
23. Reports.
24. Worksheet manager.
25. Smart Content Studio.
26. Announcements/messages.
27. Content importer.
28. School overview.
29. Settings and backups.

## **Student**

30. Mission Control.
31. My quests.
32. Unit detail.
33. Assignment list.
34. Quiz player.
35. Game player.
36. Worksheet player.
37. Quiz results.
38. Progress report.
39. Badges.
40. Avatar customization.

## **Parent**

41. Parent overview.
42. Child switcher.
43. Child progress.
44. TEKS mastery.
45. Assignment timeline.
46. Activity history.
47. Messages.
48. Printable weekly report.

All screens must have working navigation, data connections, valid empty states, and functional primary actions.

Do not create nonfunctional buttons.

# **16. Application File Structure**

Use the following proposed structure or an equivalent modular implementation.

```
xplorers-lms/
|
|-- index.html
|-- README.md
|-- assets/
|   |-- css/
|   |   |-- base.css
|   |   |-- theme.css
|   |   |-- components.css
|   |   |-- responsive.css
|   |   |-- print.css
|   |
|   |-- images/
|   |   |-- logo.svg
|   |   |-- avatars/
|   |   |-- icons/
|   |
|   |-- sounds/
|   |-- fonts/
|
|-- js/
|   |-- app.js
|   |-- router.js
|   |-- state.js
|   |
|   |-- data/
|   |   |-- adapter.js
|   |   |-- localStorageAdapter.js
|   |   |-- firebaseAdapter.stub.js
|   |   |-- supabaseAdapter.stub.js
|   |   |-- validators.js
|   |   |-- migrations.js
|   |   |-- backup.js
|   |
|   |-- auth/
|   |   |-- login.js
|   |   |-- permissions.js
|   |   |-- familyCodes.js
|   |
|   |-- services/
|   |   |-- users.js
|   |   |-- classes.js
|   |   |-- activities.js
|   |   |-- assignments.js
|   |   |-- attempts.js
|   |   |-- grading.js
|   |   |-- mastery.js
|   |   |-- analytics.js
|   |   |-- gamification.js
|   |   |-- messages.js
|   |   |-- recommendations.js
|   |
|   |-- content/
|   |   |-- questImporter.js
|   |   |-- worksheetImporter.js
|   |   |-- sourceValidator.js
|   |   |-- contentNormalizer.js
|   |   |-- teksCatalog.js
|   |
|   |-- player/
|   |   |-- quizEngine.js
|   |   |-- timer.js
|   |   |-- scoring.js
|   |   |-- feedback.js
|   |   |-- accommodations.js
|   |   |-- redemption.js
|   |   |-- questionRenderers/
|   |
|   |-- game/
|   |   |-- sessionManager.js
|   |   |-- leaderboard.js
|   |   |-- powerUps.js
|   |   |-- avatarManager.js
|   |   |-- gameLauncher.js
|   |
|   |-- generators/
|   |   |-- templateEngine.js
|   |   |-- mathGenerators.js
|   |   |-- worksheetGenerator.js
|   |   |-- quizGenerator.js
|   |
|   |-- ui/
|   |   |-- components/
|   |   |-- teacher/
|   |   |-- student/
|   |   |-- parent/
|   |
|   |-- utils/
|       |-- dates.js
|       |-- csv.js
|       |-- math.js
|       |-- ids.js
|       |-- security.js
|
|-- data/
|   |-- seed.js
|   |-- content-bundle.js
|   |-- demo-schema.json
|
|-- curriculum/
|   |-- Pre-K Texas Math/
|   |-- Kindergarten Texas Math/
|   |-- Grade 1 Texas Math/
|   |-- Grade 2 Texas Math/
|   |-- Grade 3 Texas Math/
|   |-- Grade 4 Texas Math/
|   |-- Grade 5 Texas Math/
|   |-- Grade 6 Texas Math/
|   |-- Grade 7 Texas Math/
|   |-- Grade 8 Texas Math/
|
|-- scripts/
|   |-- build-content.mjs
|
|-- tests/
|   |-- data-tests.js
|   |-- importer-tests.js
|   |-- grading-tests.js
|   |-- mastery-tests.js
|   |-- workflow-tests.js
```

### **Runtime compatibility**

Since the deliverable must open locally:

- Use classic JavaScript scripts with a defined dependency order, or produce a bundled JavaScript file.
- Do not rely on runtime ES-module imports if they fail under `file://`.
- Bundle all dependencies locally.
- `build-content.mjs` may be a development-time tool only.
- The final application must not require Node.js, npm, Vite, or a server to run.

The offline HTML games must remain accessible using their relative file paths where the browser permits.

# **17. LocalStorage, Backup, and Data Recovery**

## **17.1 Persistence**

Every meaningful action must persist:

- User changes.
- Class changes.
- Assignment creation.
- Quiz responses.
- Attempt progress.
- Mastery changes.
- XP and badges.
- Parent links.
- Messages.
- Settings.

Autosave immediately after each submitted question and at other important state transitions.

Keep writes small and debounce noncritical changes.

Implement transactional validation and a revision counter. Because localStorage does not provide true atomic multi-tab transactions, detect conflicting revisions and avoid silently overwriting newer state.

## **17.2 Export**

Provide **Export All Data**.

Download:

```
xplorers-lms-backup-YYYY-MM-DD.json
```

Include:

- Schema version.
- Export timestamp.
- Users.
- Classes.
- Content metadata.
- Activities.
- Assignments.
- Attempts.
- Responses.
- Mastery.
- Badges.
- Messages.
- Settings.
- Other persisted entities.

Store only serializable data. Do not assume a backup contains the PDF/HTML asset files themselves.

Warn that backups may include student names, progress, and other personal information, and should be stored securely.

## **17.3 Import**

Provide:

```
Restore Backup
Merge Import
```

Restore must:

1. Validate JSON structure.
2. Validate schema version.
3. Validate record relationships.
4. Preview counts.
5. Warn about overwriting.
6. Require explicit confirmation.
7. Create a recovery snapshot where storage capacity allows.
8. Apply the import.
9. Rebuild calculated mastery and indexes.
10. Show success or error details.

For merge imports, define stable-ID conflict rules and show conflicts rather than silently losing data.

Do not treat a merged cross-device backup as real-time synchronization.

## **17.4 Storage quota**

Monitor localStorage size.

Show warnings at configurable thresholds, such as 70%, 85%, and 95% of measured available capacity.

Avoid storing:

- Large PDF binaries.
- Images as base64 when local files are available.
- Audio recordings.
- Duplicated question collections.
- Unnecessary chart caches.

Provide a data usage panel and archival/export guidance.

If a write fails because storage is full, preserve existing records, alert the user, and offer export/recovery options.

# **18. Seed Demo Environment**

On first launch, provide a **Load Demo School** option.

Seed one school:

```
Xplorers Academy Demo School
```

Create exactly:

- 1 teacher.
- 2 classes.
- 6 students.
- 2 parents.

Use fictional student names and synthetic progress data.

## **18.1 Demo users**

| Role    | Name            | Username     | Demo PIN |
| ------- | --------------- | ------------ | -------- |
| Teacher | Taylor Morgan   | teacher.demo | 2468     |
| Student | Ava Explorer    | ava.demo     | 1111     |
| Student | Noah Explorer   | noah.demo    | 1112     |
| Student | Mia Explorer    | mia.demo     | 1113     |
| Student | Liam Explorer   | liam.demo    | 1114     |
| Student | Zoe Explorer    | zoe.demo     | 1115     |
| Student | Ethan Explorer  | ethan.demo   | 1116     |
| Parent  | Jordan Explorer | parent.one   | 3333     |
| Parent  | Casey Explorer  | parent.two   | 4444     |

Demo PINs are for test data only. Never use them as production defaults.

Store only derived verification values after initialization.

## **18.2 Demo classes**

**Class A**

```
Grade 3 Math Explorers
Teacher: Taylor Morgan
Students: Ava, Noah, Mia
```

**Class B**

```
Grade 8 Math Explorers
Teacher: Taylor Morgan
Students: Liam, Zoe, Ethan
```

Parent links:

```
Jordan Explorer -> Ava, Noah
Casey Explorer -> Liam, Zoe
```

Mia and Ethan remain unlinked initially so the family-code workflow can be tested.

## **18.3 Demo activity data**

Seed:

- At least six activities.
- At least four published assignments.
- At least two completed assignments.
- Several in-progress attempts.
- Representative right and wrong answers.
- At least three TEKS mastery levels.
- Several badges.
- Two class announcements.
- One parent-specific teacher message.
- One completed local game session.
- One draft assignment.
- One overdue assignment.

Use representative sample questions only when the original content files have not been imported.

Mark all synthetic content as demo data.

Once actual curriculum is imported, prefer the imported material.

## **18.4 Demo login display**

Include an optional **Show Demo Credentials** panel on the first-launch login screen.

Allow users to reset the demo environment.

Require confirmation because reset deletes local demo progress.

# **19. Build Sequence**

Implement in the following order.

## **Phase 1 — Application foundation**

Build:

1. Static application shell.
2. Responsive dark-space theme.
3. Routing.
4. Shared UI components.
5. Data adapter interface.
6. localStorage adapter.
7. Data validation.
8. Demo initialization.
9. Backup/export/import.

Deliverable: a working offline shell with reliable persistent data.

## **Phase 2 — Roles and school management**

Build:

1. Teacher/student/parent PIN login.
2. Role permissions.
3. Teacher dashboard.
4. Class management.
5. Student management.
6. Enrollment.
7. Accommodations.
8. Parent family-code linking.

Deliverable: teachers can create and manage classes and users.

## **Phase 3 — Content integration**

Build:

1. Quest JSON importer.
2. Worksheet JSON importer.
3. Content normalization.
4. TEKS mapping.
5. Activity library.
6. Question library.
7. Lesson renderer.
8. Worksheet renderer.
9. Standalone game launcher.
10. PDF asset references.

Deliverable: imported curriculum is browsable and usable.

## **Phase 4 — Assessment engine**

Build:

1. Unified question renderer.
2. All 25 question types.
3. Scoring engine.
4. Timers.
5. Autosave.
6. Accommodations.
7. Feedback.
8. Manual grading.
9. Attempt persistence.

Deliverable: students can complete graded activities offline.

## **Phase 5 — Assignment modes**

Build:

1. Assignment wizard.
2. Self-paced mode.
3. Homework mode.
4. Game mode.
5. Locked test mode.
6. Printable mode.
7. Local live-session simulation.

Deliverable: one activity works in all six modes.

## **Phase 6 — Gamification**

Build:

1. XP.
2. Levels.
3. Streaks.
4. Avatars.
5. Badges.
6. Leaderboards.
7. Power-ups.
8. Redemption rounds.
9. Rewards and feedback.

Deliverable: fully working student engagement system.

## **Phase 7 — Dashboards and analytics**

Build:

1. Teacher gradebook.
2. TEKS mastery heatmap.
3. Student drill-down.
4. School dashboard.
5. Student progress.
6. Parent dashboard.
7. Weekly printable reports.
8. CSV exports.
9. Recommendation engine.

Deliverable: reports calculated from genuine stored assessment data.

## **Phase 8 — Offline generators**

Build:

1. Question templates.
2. Worksheet generator.
3. Quiz generator.
4. Practice recommendations.
5. Parent summaries.

Deliverable: offline generation of validated learning materials.

## **Phase 9 — Testing and refinement**

Perform:

1. Import validation tests.
2. Grading tests.
3. Permission tests.
4. Data persistence tests.
5. Backup/restore tests.
6. Accessibility testing.
7. Mobile responsiveness.
8. Multi-tab behavior tests.
9. Offline runtime verification.
10. Full teacher/student/parent workflow testing.

Deliverable: tested release with no critical unfinished workflows.

# **20. Acceptance Test Checklist**

The developer must complete the following checklist before declaring Version 1 ready.

## **20.1 Offline operation**

- `index.html` opens directly without a server.
- No network dependency is required.
- All bundled JavaScript and CSS load.
- No essential `file://` CORS failures occur.
- Refreshing the page preserves progress.
- Application works with internet disconnected.
- Missing local source assets produce actionable messages.

## **20.2 Content integration**

- All ten grade folders are supported.
- Every supplied quest JSON can be validated and imported.
- Lesson, quiz, and boss pages import correctly.
- Every imported eight-question quiz preserves its question count and type distribution.
- Typed-input answers separated by `|` are correctly parsed.
- Ordering and matching answer structures are preserved.
- All 88 worksheet units are recognized when the complete source inventory is supplied.
- Worksheet warmups and sections display correctly.
- Worksheet answer keys remain accurate.
- PDF print/open functionality works for valid mapped files.
- Standalone HTML games open with a working fallback.
- TEKS identifiers are preserved without fabricated mappings.
- Duplicate imports do not duplicate the curriculum.
- Re-importing content preserves prior attempt history.

## **20.3 Authentication and permissions**

- Teacher can log in with a PIN.
- Student can log in with a PIN.
- Parent can log in with a PIN.
- Teacher can create a class.
- Teacher can create a student.
- Teacher can enroll a student.
- Teacher can reset a student PIN.
- Parent can link a child using a family code.
- Parent cannot view an unrelated student.
- Student cannot access teacher gradebook data.
- Teacher cannot access another teacher's class without permission.

## **20.4 Teacher workflow**

- Teacher can browse imported content.
- Teacher can create an activity from library questions.
- Teacher can assign an existing quest quiz.
- Teacher can assign an existing worksheet.
- Teacher can select all six modes.
- Teacher can configure a due date.
- Teacher can set accommodations.
- Teacher can preview and publish an assignment.
- Teacher can host a local simulated live session.
- A join code is created and validated.
- Local session leaderboard updates correctly.
- Teacher can inspect attempts.
- Teacher can manually grade open responses.
- Gradebook calculations are correct.
- TEKS mastery heatmap is correct.
- Teacher can export valid CSV.
- Teacher can create an announcement.

## **20.5 Student workflow**

- Student sees their assigned work.
- Student sees due dates.
- Student can start an assignment.
- Student can resume an incomplete assignment.
- Student can complete all supported question types.
- Timer behavior is correct.
- Read-aloud works where supported.
- Extended time applies correctly.
- Reduced choices work without making the correct answer obvious.
- Correct and incorrect feedback appears according to settings.
- Redemption works on eligible activities.
- Original answers remain preserved.
- XP is issued correctly.
- Badge rules work.
- Avatar selection persists.
- Quest progress updates.
- Worksheet responses save correctly.
- Student progress shows accurate TEKS results.

## **20.6 Parent workflow**

- Parent sees only linked children.
- Child switcher works.
- Progress summary is accurate.
- TEKS mastery displays correctly.
- Upcoming assignments display correctly.
- Recent activity displays correctly.
- Teacher messages appear from available local records.
- Weekly report prints correctly.

## **20.7 Scoring and analytics**

- Single-select scoring is correct.
- Multiple-select scoring is correct.
- Numeric tolerance works.
- Accepted typed answers work.
- Ordering partial credit works.
- Matching partial credit works.
- Fraction equivalence works.
- Graph question validation works.
- Composite question scoring works.
- Manual grading updates reports.
- Accuracy uses earned/possible points.
- Mastery follows below 60, 60–79.99, and 80+ thresholds.
- Insufficient evidence is marked provisional.
- Redemption does not improperly inflate official mastery.
- Repeat attempts follow the selected report policy.
- Incomplete attempts are not incorrectly counted as zero.
- XP and academic grades remain separate.

## **20.8 Storage and recovery**

- All required entities are persisted.
- Data export produces valid JSON.
- Backup import validates the schema.
- Restore preserves relationships.
- Merge conflicts are detected.
- Invalid backup files are rejected safely.
- Storage quota errors are handled.
- Reset requires confirmation.
- Schema version migrations are supported.
- A second browser tab does not silently destroy newer progress.

## **20.9 UI and accessibility**

- Teacher desktop layout works.
- Student tablet layout works.
- Student mobile layout works.
- Parent mobile layout works.
- Keyboard navigation works.
- Focus indicators are visible.
- Color contrast is adequate.
- Reduced-motion setting works.
- Sound can be disabled.
- Print layouts exclude unnecessary navigation.
- Empty, loading, success, and error states are present.
- All primary UI actions function.

# **21. Required Automated Tests**

Create a lightweight offline test runner that can run through a browser test page or a development-time harness.

At minimum include unit tests for:

```
Quest import normalization
Worksheet import normalization
Duplicate detection
Stable source IDs
Activity versioning
Answer normalization
Multiple-choice grading
Numeric grading
Ordering grading
Matching grading
Fraction grading
Mastery calculation
Mastery thresholds
Low-evidence status
XP idempotency
Leaderboard ranking
Accommodations
Attempt recovery
CSV escaping
Family code linking
Role permissions
JSON export/import
Schema migration
Storage conflict detection
```

Use deterministic fixture data and include edge cases.

Example grading assertions:

```
assertGrade({
  type: "numeric",
  answer: 0.5,
  correct: 0.5,
  expected: 1
});

assertGrade({
  type: "short_text",
  answer: "TWELVE",
  accepted: ["12", "twelve", "12.0"],
  expected: 1
});

assertGrade({
  type: "matching",
  correctPairs: 4,
  totalPairs: 5,
  expected: 0.8
});
```

Do not declare question grading complete until its automated tests pass.

# **22. Performance, Privacy, and Engineering Quality**

## **22.1 Performance**

Target:

- Initial login screen rendering within approximately two seconds on a typical modern laptop using bundled assets.
- Smooth student quiz interactions.
- No full dashboard re-render for every keystroke.
- Responsive gradebook filters.
- Efficient mastery calculations.
- Support for at least 100 students, 500 activities, and 10,000 responses in a typical browser where localStorage capacity permits.

These are engineering targets, not guarantees. Detect practical storage limits and avoid claiming unlimited capacity.

Use incremental calculations and compact data structures when possible.

## **22.2 Privacy**

Because the application involves children:

- Use fictional demo data only.
- Display a local-data privacy notice.
- Do not include advertising trackers.
- Do not collect analytics remotely.
- Do not send student information to external servers.
- Do not include third-party tracking scripts.
- Do not display full student names on public leaderboards by default.
- Limit access to local records by role.
- Provide deletion and export controls.
- Avoid unnecessary sensitive information.
- Clearly explain the privacy limitations of localStorage.

Do not represent this offline prototype as automatically FERPA- or COPPA-compliant. Production deployment requires a separate privacy, security, retention, consent, and legal review.

## **22.3 Engineering practices**

Use:

- Modular source files.
- Consistent naming.
- Input validation.
- Defensive programming.
- Accessible semantic UI.
- Reusable components.
- Service-layer business logic.
- Structured error handling.
- Centralized configuration.
- Data migrations.
- Automated tests.
- Clear documentation.

Avoid:

- Huge monolithic HTML scripts.
- Direct localStorage access scattered throughout components.
- Hardcoded student progress.
- Hardcoded grade content.
- Static fake charts presented as real reports.
- Duplicate scoring logic.
- Unsafe expression evaluation.
- Silent import failures.
- Nonfunctional placeholder buttons.

# **23. Future Firebase/Supabase Migration Readiness**

Version 1 must not require a backend, but all relevant code must be prepared for migration.

## **23.1 Adapter contract**

Future adapters must implement the same data interface:

```
initialize
get
list
create
update
delete
transaction
subscribe
exportAll
importAll
```

No dashboard, quiz renderer, or grading component should need substantial rewriting when replacing the adapter.

## **23.2 Future backend mappings**

| Local entity   | Future backend table |
| -------------- | -------------------- |
| users          | users/profiles       |
| classes        | classes              |
| enrollments    | enrollments          |
| activities     | activities           |
| assignments    | assignments          |
| attempts       | attempts             |
| responses      | responses            |
| mastery        | mastery              |
| badges         | badge_awards         |
| messages       | messages             |
| sessions       | live_sessions        |
| contentSources | content_sources      |
| familyCodes    | family_codes         |
| auditEvents    | audit_events         |

Prepare for:

- Real authentication.
- Multi-tenant organization isolation.
- School administration.
- Database row-level security.
- Real-time quiz participation.
- Cross-device synchronization.
- Cloud content storage.
- Parent access from independent devices.
- Teacher collaboration.
- Durable backups.
- Audit trails.
- Student data privacy controls.

Future production authentication must replace local PIN verification with secure identity management; do not simply copy PIN hashes into a public cloud table.

## **23.3 Real-time upgrade path**

For future live sessions:

```
Teacher Host
    |
    v
Realtime Backend
    |
    +-- Student Device 1
    +-- Student Device 2
    +-- Student Device 3
    +-- Student Device N
    |
    v
Synchronized Session State
    |
    v
Live Leaderboard
```

Keep live session state separate from academic activity definitions so this upgrade does not change question content or grading contracts.

# **24. Final Developer Deliverables**

Produce a complete, downloadable project containing:

1. Working Xplorers LMS application.
2. `index.html` offline entry point.
3. Modular HTML/CSS/JavaScript source.
4. Teacher, Student, and Parent dashboards.
5. PIN-based local account workflows.
6. All specified JSON entities and storage adapter.
7. Curriculum import and normalization system.
8. Quest, lesson, boss, and worksheet support.
9. A functional 25-type question engine.
10. All six instructional delivery modes.
11. Local simulated live sessions.
12. Gamification and leaderboard features.
13. TEKS mastery engine.
14. Teacher gradebook and school reports.
15. Parent printable weekly reports.
16. Offline question and worksheet generators.
17. JSON backup and restore.
18. CSV export.
19. Demo environment with exact required user counts.
20. Automated tests and test results.
21. `README.md` with setup, operation, backup, limitations, and migration guidance.

### **README must explain**

- How to open the LMS offline.
- How to initialize the demo school.
- How to log in as each role.
- How to import curriculum JSON.
- How to map PDF and HTML game assets.
- How to create classes and students.
- How to assign quizzes and worksheets.
- How to run Local Classroom Simulation.
- How to export and restore data.
- Known browser limitations.
- Storage capacity considerations.
- Future backend migration architecture.

# **25. Definition of Done**

**Xplorers LMS Version 1 is complete only when the following end-to-end scenario works:**

A teacher opens the application offline, logs in, creates a class, enrolls students, imports an existing Grade 8 Texas Math quest, imports its worksheet JSON, selects a Slope Summit activity, and assigns it to students.

A student logs in, sees the assignment, completes the interactive questions, receives correct scoring and feedback, earns XP, and sees updated progress.

The teacher opens the gradebook, reviews results, inspects the TEKS mastery heatmap, identifies a student needing help, and assigns a targeted worksheet.

A linked parent logs in, selects their child, sees the updated assignment results and TEKS mastery status, reads a teacher message, and prints a weekly progress report.

The teacher then exports the application data, clears the local demo state, restores the JSON backup, and verifies that users, classes, activities, attempts, scores, mastery, badges, and messages are preserved accurately.

The same existing quiz must also work in the remaining delivery modes, including a local simulated live session, game presentation, locked-test presentation, and printable paper format.

All of this must function without an internet connection or backend service.

## **Final build directive**

**Build Xplorers LMS as a complete offline-first EdTech product, not a proof of concept.**

Reuse the supplied curriculum rather than recreating it. Preserve existing question answers and TEKS alignments. Implement the specified roles, data entities, delivery modes, question types, gamification, accommodations, grading, dashboards, reports, and generators as connected functional systems.

Prioritize academic correctness, reliable persistence, usability for young learners, accessible design, teacher efficiency, and a clean path to future multi-device deployment.

Do not substitute mock data for real calculations outside the clearly identified demo environment. Do not claim unsupported browser capabilities. Do not omit requested functionality without documenting the limitation.

The finished system should feel like a cohesive Xplorers Academy learning platform, with an engaging student experience, powerful teacher tools, and understandable parent reporting.

**Final output: complete working offline application, source code, demo data, automated tests, and documentation.**

**DO NOT DEPLOY.**