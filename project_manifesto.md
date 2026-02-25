PROJECT MANIFESTO

1. Project Title & One-Liner

Project Title: ALERTANET (Neighborhood Safe-Watch App)
One-Liner:
 A web-based reporting platform for barangay residents that allows fast and organized submission of community safety concerns.

2. The Problem Statement

For: Barangay residents and officials
Who wants to: Report and monitor community concerns efficiently
Our project is a: Web-based reporting system
That provides: A centralized platform for submitting and tracking minor incidents and safety issues

3. User Persona
Name: Juan Dela Cruz

Role / Situation:
A regular resident who wants a simple way to report concerns to barangay officials.

Goals:
Easily report neighborhood problems


Receive updates on submitted reports
Communicate concerns without going physically to the barangay hall


Frustrations:
Manual reporting is slow
No tracking system for complaints
Hard to know if officials acted on a report

4. Feature Prioritization (MoSCoW Method)

Must Have (MVP – Website Only)
User registration and login
Online incident report submission
Admin/official dashboard
View list of submitted reports
Update report status
Simple notification system within the website

Should Have

Upload images as evidence
Search and filter reports
Category selection (noise, theft, disturbance, etc.)


Could Have

Dark mode interface
User profile editing
Report history analytics

Won’t Have (Out of Scope)

Mobile application
SMS alerts
GPS tracking
Live chat system
Emergency calling features

5. Core User Flow
Main website process:
Resident → Login → Submit Report → System Saves Report → Barangay Official Views Report → Official Updates Status → Resident Sees Update

6. High-Level Data Schema

Data Models:
User
user_id
name
email
password
user_type (resident or admin)
Report
report_id
user_id
title
description
category
date_submitted
status
Admin Log
log_id
admin_id
action
date

7. Proposed Tech Stack

Frontend: HTML, CSS, JavaScript
Backend: PHP
Database: MySQL
Deployment: XAMPP / Local Web Server

8. MVP Milestone Tracker

Week 1: Design website UI and database
Week 2: Create login and registration
Week 3: Build report submission page
Week 4: Create admin dashboard
Week 5: Implement report status updates
Week 6: Testing and bug fixing

9. Definition of Done

Users can register and log in
Reports can be submitted through the website
Admin can view all reports
Admin can update report status
Users can see status of their reports
Website works properly on a browser


Short Explanation of ALERTANET (Website Version)
ALERTANET is a web-based platform that allows barangay residents to report minor incidents and concerns online. Instead of going personally to the barangay hall, users can submit complaints through the website. Barangay officials can then view, monitor, and update the status of each report using an admin dashboard. This makes community reporting faster, more organized, and more efficient.

Example:
A resident notices loud noise and disturbance in their neighborhood. They open the ALERTANET website, log in, and submit a report describing the problem. The barangay official sees the report on the dashboard and updates its status to “Under Review.” The resident can check the website anytime to see the progress.
