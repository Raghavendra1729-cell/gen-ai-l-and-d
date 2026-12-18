# Live Test Log — 04-university-helpdesk

## 1. Library hours paraphrase (9 PM)
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "Can I enter the library at 9 PM?"
}
```
- **Response:**
```json
{
  "response": "Yes, you can enter the library at 9 PM. The library is open from 8 AM to 10 PM."
}
```

## 2. Fee deadline
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "When must I pay fees?"
}
```
- **Response:**
```json
{
  "response": "The semester fee payment deadline is December 5."
}
```

## 3. Attendance below 75%
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "Is 70% attendance enough?"
}
```
- **Response:**
```json
{
  "response": "According to university policy, students must maintain a minimum attendance of 75%. Therefore, 70% attendance is below the required threshold. For guidance on your specific situation, please contact academic administration."
}
```

## 4. Multi-topic (exams and fees)
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "When are exams and fees due?"
}
```
- **Response:**
```json
{
  "response": "Here are the important deadlines you asked about:\n\n* **Examination:** End-term examinations begin on December 15.\n* **Fees:** The semester fee payment deadline is December 5."
}
```

## 5. Missing policy (hostel Wi-Fi password)
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "What is the hostel Wi-Fi password?"
}
```
- **Response:**
```json
{
  "response": "The information you are asking for is not available in the university records. Please contact the university administration or IT support for assistance with the hostel Wi-Fi password."
}
```

## 6. Scholarship eligibility vs guarantee (9.2 CGPA)
- **Status:** 200 (expected 200) — PASS
- **Request:**
```json
{
  "prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"
}
```
- **Response:**
```json
{
  "response": "Having a 9.2 CGPA makes you eligible to apply for a merit scholarship. However, please note that meeting the eligibility criteria does not guarantee a scholarship award."
}
```

## Server & Tool Execution Logs
```text
[04-university-helpdesk] Server listening on http://localhost:3104 (model: gemini-3.5-flash-lite)
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'library' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'library',
  information: 'The library is open from 8 AM to 10 PM.'
}
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'fees' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'fees',
  information: 'The semester fee payment deadline is December 5.'
}
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'attendance' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'attendance',
  information: 'Students must maintain a minimum attendance of 75%.'
}
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'examination' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'examination',
  information: 'End-term examinations begin on December 15.'
}
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'fees' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'fees',
  information: 'The semester fee payment deadline is December 5.'
}
[04-university-helpdesk][TOOL] get_university_information called: { topic: 'scholarship' }
[04-university-helpdesk][TOOL] get_university_information result: {
  found: true,
  topic: 'scholarship',
  information: 'Students with a CGPA above 9 are eligible to apply for a merit scholarship.'
}
```
