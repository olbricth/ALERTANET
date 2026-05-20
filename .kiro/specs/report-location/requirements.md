# Requirements Document

## Introduction

This feature adds precise GPS-based location capture to the ALERTANET report submission workflow and upgrades the dashboard map to display report pins at exact geographic coordinates. Currently, the `Report` model stores location as a free-text string (e.g., "near the market") and the dashboard map geocodes that string via the Nominatim API — a slow, rate-limited, and imprecise process. This feature replaces that approach by capturing latitude/longitude at submission time, either automatically via the browser Geolocation API or manually via an interactive pin-drop map embedded in the report form. The dashboard map then renders each report pin at its exact stored coordinates, eliminating geocoding latency and improving accuracy.

---

## Glossary

- **Report_Form**: The React component (`ReportForm.jsx`) used by community members to submit incident reports.
- **Dashboard_Map**: The interactive Leaflet map rendered inside `DashboardHome.jsx` that displays submitted reports as pins.
- **Geolocation_API**: The browser's built-in `navigator.geolocation` interface for obtaining the device's current GPS/network position.
- **Pin_Drop_Map**: An interactive Leaflet map embedded in the Report_Form that allows the user to drag a marker to manually set or adjust the report location.
- **Coordinates**: A latitude/longitude pair stored as two separate decimal-degree values (`latitude`, `longitude`), each with at least 6 decimal places of precision.
- **Django_Backend**: The Python/Django REST API (`BACKEND/DJANGO`) that owns the `Report` model and persists report data.
- **Java_Backend**: The Spring Boot service (`BACKEND/JAVA`) that receives report data via webhook from the Django_Backend.
- **Location_Text**: The existing free-text `location` field on the `Report` model, retained for human-readable address or landmark description.
- **Report**: The data entity representing a submitted incident, currently containing `reporter`, `contact`, `location`, `description`, `status`, `timestamp`, and `attached_image`.
- **WebSocket_Broadcast**: The real-time push of new report data to connected dashboard clients via Django Channels.

---

## Requirements

### Requirement 1: Auto-Detect Location on Form Load

**User Story:** As a community member submitting a report, I want the form to automatically detect my current GPS location, so that I do not have to manually type my address and the coordinates are accurate.

#### Acceptance Criteria

1. WHEN the Report_Form is rendered and the user has agreed to the Terms & Conditions, THE Report_Form SHALL request the device's current position using the Geolocation_API.
2. WHEN the Geolocation_API returns a position successfully, THE Report_Form SHALL populate the `latitude` and `longitude` state fields with the returned coordinates, rounded to 6 decimal places.
3. WHEN the Geolocation_API returns a position successfully, THE Report_Form SHALL display the detected coordinates to the user in a read-only field formatted as `{latitude}, {longitude}`.
4. IF the Geolocation_API request is denied by the user, by the browser due to policy, or due to an insecure context, THEN THE Report_Form SHALL display an inline notice informing the user that location detection was denied and that they may set the location manually using the Pin_Drop_Map; all other form fields and the submit action SHALL remain enabled while the notice is displayed.
5. IF the client-side 10-second timer expires before the Geolocation_API responds, THEN THE Report_Form SHALL display an inline notice informing the user that location detection timed out and that they may set the location manually using the Pin_Drop_Map; all other form fields and the submit action SHALL remain enabled while the notice is displayed.
6. WHILE the Geolocation_API request is pending, THE Report_Form SHALL display a loading indicator in the location section.
7. WHEN the Geolocation_API request resolves (either successfully or with an error), THE Report_Form SHALL remove the loading indicator.

---

### Requirement 2: Manual Pin-Drop Map in Report Form

**User Story:** As a community member submitting a report, I want to drag a pin on a map to set or adjust the exact location of the incident, so that I can correct GPS inaccuracies or specify a location different from my current position.

#### Acceptance Criteria

1. THE Report_Form SHALL render an interactive Leaflet map (Pin_Drop_Map) within the location section of the form, below the auto-detected coordinates display, with a fixed height of 400px.
2. THE Report_Form SHALL initialize the `latitude` and `longitude` state fields to `null`; these fields SHALL only hold numeric decimal values or `null`.
3. WHEN the Report_Form renders the Pin_Drop_Map, THE Pin_Drop_Map SHALL display a draggable marker at the current `latitude` and `longitude` state values if both state fields are non-null, or at the default map center (16.6590, 120.4175) otherwise.
4. WHEN the user drags the marker to a new position on the Pin_Drop_Map, THE Report_Form SHALL update the `latitude` and `longitude` state fields with the marker's new coordinates, rounded to 6 decimal places.
5. WHEN the user clicks anywhere on the Pin_Drop_Map, THE Report_Form SHALL move the marker to the clicked position and update the `latitude` and `longitude` state fields accordingly.
6. WHEN the `latitude` and `longitude` state fields are updated from any source (Geolocation_API or Pin_Drop_Map interaction), THE Report_Form SHALL reflect the new values in the read-only coordinates display field formatted as decimal degrees rounded to 6 decimal places.
7. THE Pin_Drop_Map SHALL use the OpenStreetMap tile layer at `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`.

---

### Requirement 3: Coordinates Stored with Each Report

**User Story:** As a system administrator, I want each submitted report to store precise latitude and longitude values, so that the dashboard map can display pins at exact locations without relying on geocoding.

#### Acceptance Criteria

1. THE Django_Backend SHALL add `latitude` and `longitude` fields to the `Report` model as nullable decimal fields with a maximum of 9 digits and 6 decimal places.
2. WHEN a report is submitted with `latitude` and `longitude` values where latitude is in the range −90.0 to +90.0 (inclusive) and longitude is in the range −180.0 to +180.0 (inclusive), THE Django_Backend SHALL persist those values on the `Report` record.
3. IF a report is submitted without `latitude` or `longitude` values, THEN THE Django_Backend SHALL store `null` for those fields and accept the submission without error.
4. IF a report is submitted with `latitude` outside −90.0 to +90.0 or `longitude` outside −180.0 to +180.0, THEN THE Django_Backend SHALL reject the request with an error indicating the invalid coordinate values.
5. THE Django_Backend SHALL include `latitude` and `longitude` in the `ReportSerializer` fields list so they are returned in all API responses.
6. THE Django_Backend SHALL create a database migration that adds the `latitude` and `longitude` columns to the existing `reports` table without dropping or altering existing data.
7. WHEN the Django_Backend notifies the Java_Backend via webhook, THE Django_Backend SHALL include `latitude` and `longitude` in the webhook payload; if either value is null, it SHALL be explicitly included as `null`.
8. THE Java_Backend SHALL add `latitude` and `longitude` fields to the `Report` entity and `WebhookReportRequest` DTO so the webhook payload is accepted and persisted without error, and both fields SHALL accept `null` values.

---

### Requirement 4: Report Form Submits Coordinates

**User Story:** As a community member, I want the coordinates I set (either auto-detected or manually pinned) to be included when I submit my report, so that the exact location is saved.

#### Acceptance Criteria

1. WHEN the user submits the Report_Form, THE Report_Form SHALL include `latitude` and `longitude` as decimal values rounded to 6 decimal places in the POST request payload sent to the Django_Backend.
2. IF the user submits the Report_Form without any Coordinates having been explicitly set — meaning neither the Geolocation_API succeeded nor the user performed a drag or click on the Pin_Drop_Map — THEN THE Report_Form SHALL submit `latitude` as `null` and `longitude` as `null`.
3. THE Report_Form SHALL NOT block form submission when Coordinates are absent; the Location_Text field remains the only required location input.
4. WHEN the Django_Backend returns a 2xx response, THE Report_Form SHALL include `latitude` and `longitude` in the report object passed to the `addOrUpdateReport` context function so the in-memory report list is also updated.
5. IF the POST request to the Django_Backend fails or returns a non-2xx response, THEN THE Report_Form SHALL display an error message to the user and SHALL NOT call `addOrUpdateReport`.

---

### Requirement 5: Dashboard Map Uses Stored Coordinates

**User Story:** As a barangay official viewing the dashboard, I want report pins to appear at the exact location where each report was submitted, so that I can quickly identify the precise area of each incident.

#### Acceptance Criteria

1. WHEN the Dashboard_Map renders a report that has non-null `latitude` and `longitude` values, THE Dashboard_Map SHALL place the Leaflet marker at those stored Coordinates instead of geocoding the Location_Text.
2. WHEN the Dashboard_Map renders a report that has null `latitude` or null `longitude`, THE Dashboard_Map SHALL fall back to geocoding the Location_Text via the existing Nominatim geocoding function; IF the Location_Text is null or empty, THE Dashboard_Map SHALL silently omit the marker without displaying an error.
3. THE Dashboard_Map SHALL NOT call the Nominatim geocoding function for any report that already has stored Coordinates.
4. WHEN a new report is received via WebSocket_Broadcast and that report contains non-null `latitude` and `longitude`, THE Dashboard_Map SHALL add a new marker at those Coordinates without requiring a page reload.
5. IF a WebSocket_Broadcast report has `latitude` or `longitude` that is null, undefined, or absent from the broadcast payload, THEN THE Dashboard_Map SHALL attempt to geocode the Location_Text and add a marker only if geocoding succeeds; if geocoding fails, THE Dashboard_Map SHALL silently omit the marker without displaying an error.
6. IF a report with stored Coordinates is rendered on the Dashboard_Map, THE Dashboard_Map marker popup SHALL display the Coordinates in the format `{latitude}, {longitude}` alongside the existing reporter name, location text, description, and status fields.

---

### Requirement 6: Coordinates Validation

**User Story:** As a system administrator, I want the backend to validate submitted coordinates, so that malformed or out-of-range values do not corrupt the report data.

#### Acceptance Criteria

1. IF a report submission includes a `latitude` value outside the range −90 to 90 (inclusive), THEN THE Django_Backend SHALL reject the request with HTTP 400 and an error message identifying the `latitude` field and the violated range constraint.
2. IF a report submission includes a `longitude` value outside the range −180 to 180 (inclusive), THEN THE Django_Backend SHALL reject the request with HTTP 400 and an error message identifying the `longitude` field and the violated range constraint.
3. IF a report submission includes a `latitude` value that is not a valid decimal number, THEN THE Django_Backend SHALL reject the request with HTTP 400 and an error message identifying the `latitude` field and the reason (invalid format).
4. IF a report submission includes a `longitude` value that is not a valid decimal number, THEN THE Django_Backend SHALL reject the request with HTTP 400 and an error message identifying the `longitude` field and the reason (invalid format).
5. IF a report submission omits both `latitude` and `longitude` fields entirely, THEN THE Django_Backend SHALL accept the submission and store `null` for both fields.
6. WHEN a report submission includes `latitude` and `longitude` values that pass all validation rules in criteria 1–4, THE Django_Backend SHALL accept the submission and persist the coordinate values.
