# Development standards

## Identity and releases
Use `NCCTC-SIM-SUBJECT-###` with an immutable three-digit category sequence. Reserve IDs in the registry; never reuse them. File names match IDs exactly with `.html`. Do not include course, module or year in IDs. Keep published paths stable. Use semantic versioning MAJOR.MINOR.PATCH; record legacy 1.0 as displayed until revised. Major changes alter required tasks or report structure; minor changes add compatible features; patches correct defects. Record changes and retest before release. Use a branch and pull request for changes to live simulations.

## Instructional design
Mission briefing, interactive environment, decisions, feedback, reflection and report. Use clear language, fictional data, explicit constraints and meaningful feedback. Record learning objectives, expected duration and suggested grading separately from permanent identity.

## Technical design
Prefer self-contained HTML/CSS/JS; shared dependencies must be versioned and tested. Use relative links for GitHub project hosting. Avoid external tracking, secrets, student identifiers and network submission. Use textContent for untrusted input. Validate numeric inputs and required fields; allow manual report copying if clipboard access fails. No automatic Canvas submission or grading without approved integration.

## Visual and accessibility standards
Arial/Helvetica, navy #040F26, gold #BE902F, blue #2457A7, light blue #EAF0F6, light gold #F8F5ED, gray #D5DBE2. Use readable contrast, semantic headings, labels, keyboard access, visible focus, responsive layouts and non-color-only feedback. Test at 200% zoom.

## Release gate
Complete the testing procedures, update registry and changelog, and obtain institutional approval before student use. Public repository content is not private.
