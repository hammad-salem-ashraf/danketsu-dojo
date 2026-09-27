# DANKETSU KARATE-DO Management System

## Goal
Build a secure, responsive karate school operations platform for DANKETSU KARATE-DO, following the selected **Kinetic dojo glass** direction. The system will connect accounts, families, classes, attendance, memberships, billing, grading, events, staff, documents, inventory, reporting, and audit records.

## Release approach
Because the brief covers seventeen connected business areas, build it as a production-ready foundation followed by complete module slices. Every slice will include permissions, data rules, responsive screens, validation, useful empty states, and clearly labeled demo data.

### Phase 1 — Secure foundation and usable owner workspace
- Create email/password and Google sign-in, invitations, confirmation, password reset, sign-out, and session handling.
- Create full profiles for students, guardians, instructors, staff, and administrators, including configurable fields and account states.
- Add private profile-photo storage with preview, crop, replace, and remove controls.
- Add default roles, multi-role assignment, location/program/class scoping, and module/action permissions.
- Build the selected owner dashboard at `/dashboard` with global navigation, location context, indicators, today’s schedule, grading readiness, priorities, recent activity, quick actions, and a visible “demo data” label.
- Build responsive sign-in, registration, invitation, and profile flows.

### Phase 2 — Daily dojo operations
- People and family records with guardian-child links and protected medical/emergency details.
- Leads, trials, enrollment, approvals, and follow-up tasks.
- Programs, curriculum, belt systems, techniques, kata, and grading requirements.
- Classes, recurring timetable, rooms, capacity, bookings, waiting lists, cancellations, and make-up sessions.
- Attendance, check-in, corrections, participation notes, and instructor-facing rosters.

### Phase 3 — Commercial and progression workflows
- Membership plans, family pricing, discounts, invoices, receipts, payment records, credits, refunds, renewals, and overdue follow-up.
- Belt history, assessments, readiness, grading registration, results, promotion history, and certificates.
- Events, camps, seminars, tournaments, registration, fees, participants, and results.
- Staff schedules, qualifications, certifications, availability, assignments, and cover requests.

### Phase 4 — Administration and oversight
- Announcements, targeted messages, templates, consent, preferences, and delivery history.
- Uniform/equipment inventory, suppliers, purchases, sales, and low-stock alerts.
- Waivers, consent forms, signatures, medical documents, certificates, and expiry reminders.
- Restricted incident and safeguarding records with access tracking.
- Reports, exports, configuration, audit trails, security history, retention controls, integrations, imports, and backups.

## Role workspaces
Provide tailored navigation and dashboards for:
- Owner / Super Admin
- Administrator
- School Manager
- Instructor / Assistant Instructor
- Front Desk / Operations
- Finance Staff / Accountant
- Student
- Parent / Guardian
- Read-only Auditor

Owners can create custom roles and configure view, create, edit, approve, export, and delete access per module, with optional location, program, and class scope.

## Security and privacy
- Keep roles in a dedicated role-assignment model, never inside profiles.
- Enforce access in the database and protected server operations, not only by hiding controls.
- Separate ordinary profile data from stricter medical, emergency, finance, and safeguarding access.
- Ensure guardians can access only explicitly linked children and instructors only assigned classes/students unless granted broader access.
- Record important account, permission, export, financial, and sensitive-record actions.
- Store no raw card details; prepare payment records for a compliant provider connection.
- Use private image storage with configurable file limits and accepted formats.

## Visual system
- Preserve the selected Kinetic dojo glass composition: near-black ink background, deep panel surfaces, ember-orange emphasis, cool cyan status accents, compact operational layout, and strong condensed sports typography.
- Use Anton display headings, Barlow interface text, Barlow Condensed section labels, and JetBrains Mono for operational values.
- Keep motion fast and restrained, with reduced-motion support.
- Adapt navigation and data layouts for desktop, tablet, and mobile without losing important actions.

## Data foundation
Start with connected models for organizations/locations, profiles, families, roles/permissions/scopes, programs, ranks, classes/sessions, bookings, attendance, memberships, invoices/payments, assessments/gradings, events, staff qualifications, inventory, documents/consents, incidents, communications, tasks, and audit entries.

Seed representative DANKETSU KARATE-DO demo records in migrations so the first dashboard is useful immediately. All sample content will be visibly labeled as demo data.

## Validation
- Verify access separately as owner, staff, instructor, guardian, student, finance, and auditor.
- Verify signed-out redirects, sign-in/reset flows, sign-out cleanup, and denied direct data access.
- Verify private image upload rules and guardian/instructor scope boundaries.
- Test desktop, tablet, and mobile layouts and core keyboard/accessibility behavior.
- Run database security checks and confirm the final app has no build or runtime errors.

## External configuration
The base product will run on Lovable Cloud. Payment processing and live email/SMS delivery will remain clearly marked connection points until the school chooses providers and supplies its real currency, time zone, locations, pricing, and communication details.
