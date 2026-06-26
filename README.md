# Yara Operations Command Center

## Product Objective

A coordination-first project management platform designed for managing cross-functional initiatives, tracking execution, resolving blockers, and reporting progress to leadership.

This is not a generic task manager.

The focus is:

* Cross-team coordination
* Accountability
* Dependency management
* Escalation handling
* Executive visibility

---

# Core Workflow

Initiative Created
↓
Workstreams Defined
↓
Tasks Assigned
↓
Dependencies Mapped
↓
Execution Tracked
↓
Risks Escalated
↓
Leadership Reporting
↓
Initiative Closed

---

# User Roles

## Management Coordinator

* Create initiatives
* Assign work
* Manage dependencies
* Track progress
* Escalate blockers
* Generate reports

## Team Lead

* Manage team workload
* Update task status
* Resolve blockers

## Team Member

* View assigned work
* Update progress
* Request support

## Leadership

* View dashboards
* Monitor risks
* Review reports

---

# Navigation Structure

Dashboard

Initiatives

Tasks

Teams

Meetings

Escalations

Reports

Settings

---

# Dashboard

Answer:

* What is on track?
* What is delayed?
* What is blocked?
* Which teams need support?

## KPI Cards

* Active initiatives
* Completion rate
* Overdue tasks
* Blocked tasks
* Open escalations
* Team utilization
* Upcoming deadlines

## Visualizations

* Initiative status distribution
* Task completion trend
* Team workload heatmap
* Escalation summary
* Upcoming milestones

---

# Initiatives

Each initiative contains:

* Initiative name
* Description
* Objective
* Priority
* Owner
* Departments involved
* Start date
* End date
* Budget
* Progress
* Health score

## Statuses

* Planning
* In Progress
* At Risk
* Blocked
* Completed

---

# Initiative Detail Page

## Overview

* Progress tracker
* Timeline
* Milestones
* Risks
* Dependencies

## Tabs

Overview

Tasks

Teams

Meetings

Risks

Reports

---

# Tasks

Each task includes:

* Title
* Description
* Owner
* Department
* Priority
* Status
* Start date
* Due date
* Estimated effort
* Dependencies
* Comments

## Statuses

* Not Started
* In Progress
* Waiting
* Blocked
* Completed

## Views

* Kanban
* List
* Calendar
* Timeline

---

# Dependencies

Support:

* Finish-to-start
* Start-to-start

Examples:

Vendor Approval
↓
Venue Booking
↓
Team Allocation
↓
Execution

Blocked dependencies automatically create alerts.

---

# Teams

Track:

* Team members
* Capacity
* Allocation
* Utilization
* Skills
* Availability

## Metrics

* Tasks per member
* Workload score
* Available capacity
* Overdue assignments

---

# Meetings

Track:

* Meeting schedule
* Participants
* Agenda
* Minutes of meeting
* Action items

## Metrics

* Attendance rate
* Action item completion
* Pending decisions

---

# Escalations

Automatically generate escalations when:

* Tasks are overdue
* Dependencies are blocked
* Capacity exceeds threshold
* Milestones slip
* Risks increase

## Severity Levels

* Low
* Medium
* High
* Critical

Each escalation includes:

* Owner
* Due date
* Impact
* Resolution plan

---

# Reports

Generate:

* Weekly status reports
* Leadership summaries
* Team performance reports
* Initiative health reports

## Metrics

* Completion rate
* Delays
* Risks
* Workload distribution
* Escalation trends

---

# Health Score

Each initiative receives a score from 0–100.

Weighted by:

* Schedule adherence
* Task completion
* Blockers
* Escalations
* Team capacity
* Risk level

## Health Categories

Green: 75–100

Yellow: 50–74

Red: Below 50

---

# Demo Departments

* Operations
* HR
* Finance
* Procurement
* Marketing
* Technology

---

# Demo Initiatives

* Annual Conference
* Vendor Onboarding
* Recruitment Drive
* Sustainability Campaign
* Product Launch

Each initiative should include:

* Delays
* Dependencies
* Risks
* Resource conflicts
* Escalations

No empty states.

---

# Design Principles

* Executive summary first
* Operational detail second
* Everything actionable
* Minimal clicks
* No blank dashboards
* Every alert requires an owner

If a metric does not help prioritize, coordinate, or escalate work, remove it.
