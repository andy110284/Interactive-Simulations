/* ==================================================
   NCCTC MASTER INTERACTIVE LESSON ENGINE
   Business, Marketing & Finance
   Version: 1.1.0
   ================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const sections = Array.from(
        document.querySelectorAll(".lesson-section")
    );

    if (!sections.length) return;

    const studentName = document.getElementById("student-name");
    const progressFill = document.getElementById("progress-fill");
    const progressText = document.getElementById("progress-text");
    const reportOutput = document.getElementById("report-output");
    const generateButton = document.getElementById("generate-report");
    const copyButton = document.getElementById("copy-report");
    const resetButton = document.getElementById("reset-lesson");
    const saveStatus = document.getElementById("save-status");

    const storageKey = "NCCTC-LESSON:" + window.location.pathname;

    const completed = new Set();

    const fields = Array.from(
        document.querySelectorAll("[data-response]")
    );

    /* 01. Expandable Lesson Sections */

    function openSection(index) {
        sections.forEach((section, i) => {
            const content = section.querySelector(".section-content");
            const header = section.querySelector(".section-header");
            const isOpen = i === index;

            if (content) content.hidden = !isOpen;

            if (header) {
                header.setAttribute("aria-expanded", String(isOpen));
            }
        });
    }

    sections.forEach((section, index) => {
        const header = section.querySelector(".section-header");

        if (header) {
            header.addEventListener("click", () => {
                const content = section.querySelector(".section-content");
                if (content) {
                    openSection(content.hidden ? index : -1);
                }
            });
        }
    });

    /* 02. Response Validation */

    function hasResponse(field) {
        if (field.type === "checkbox") {
            return field.checked;
        }

        if (field.type === "radio") {
            return fields.some(item =>
                item.type === "radio" &&
                item.name === field.name &&
                item.checked
            );
        }

        return String(field.value).trim().length > 0 &&
               field.checkValidity();
    }

    function validateSection(section) {
        const required = Array.from(
            section.querySelectorAll("[data-response][required]")
        );

        let valid = true;
        let firstInvalid = null;

        required.forEach(field => {
            const answered = hasResponse(field);

            field.classList.toggle("invalid-response", !answered);

            if (!answered) {
                valid = false;
                if (!firstInvalid) firstInvalid = field;
            }
        });

        if (firstInvalid) firstInvalid.focus();

        return valid;
    }

    /* 03. Progress Tracking */

    function updateProgress() {
        const percentage = Math.round(
            completed.size / sections.length * 100
        );

        if (progressFill) {
            progressFill.style.width = percentage + "%";
            progressFill.setAttribute("aria-valuenow", percentage);
        }

        if (progressText) {
            progressText.textContent = percentage + "%";
        }

        sections.forEach((section, index) => {
            section.classList.toggle(
                "completed",
                completed.has(index)
            );
        });

        if (generateButton) {
            generateButton.disabled =
                completed.size !== sections.length ||
                !studentName ||
                !studentName.value.trim();
        }
    }

    /* 04. Complete and Continue */

    sections.forEach((section, index) => {
        const button = section.querySelector("[data-complete]");

        if (!button) return;

        button.addEventListener("click", () => {
            if (!validateSection(section)) {
                alert("Please complete all required responses.");
                return;
            }

            completed.add(index);

            updateProgress();
            saveDraft();

            if (index < sections.length - 1) {
                openSection(index + 1);
                sections[index + 1].scrollIntoView({
                    block: "start"
                });
            } else {
                openSection(-1);

                const submission = document.querySelector(
                    ".submission-panel"
                );

                if (submission) {
                    submission.scrollIntoView({
                        block: "start"
                    });
                }
            }
        });
    });

    /* 05. Automatic Session Saving */

    function saveDraft() {
        try {
            const draft = {
                studentName: studentName ? studentName.value : "",
                completed: Array.from(completed),
                responses: fields.map(field => ({
                    id: field.id,
                    value: field.value,
                    checked: field.checked
                }))
            };

            sessionStorage.setItem(
                storageKey,
                JSON.stringify(draft)
            );

            if (saveStatus) {
                saveStatus.textContent =
                    "Draft saved for this browser session.";
            }

        } catch (error) {
            if (saveStatus) {
                saveStatus.textContent =
                    "Automatic saving is unavailable.";
            }
        }
    }

    function restoreDraft() {
        try {
            const saved = sessionStorage.getItem(storageKey);

            if (!saved) return;

            const draft = JSON.parse(saved);

            if (studentName) {
                studentName.value = draft.studentName || "";
            }

            (draft.responses || []).forEach(response => {
                const field = fields.find(
                    item => item.id === response.id
                );

                if (!field) return;

                field.value = response.value;

                if (
                    field.type === "checkbox" ||
                    field.type === "radio"
                ) {
                    field.checked = response.checked;
                }
            });

            (draft.completed || []).forEach(index => {
                if (
                    sections[index] &&
                    Array.from(sections[index].querySelectorAll(
                        "[data-response][required]"
                    )).every(hasResponse)
                ) {
                    completed.add(index);
                }
            });

        } catch (error) {
            if (saveStatus) {
                saveStatus.textContent =
                    "Previous draft could not be restored.";
            }
        }
    }

    /* 06. Monitor Response Changes */

    function clearReport() {
        if (reportOutput) reportOutput.value = "";
        if (copyButton) copyButton.disabled = true;
    }

    function responseChanged(field) {
        field.classList.remove("invalid-response");

        const section = field.closest(".lesson-section");
        const index = sections.indexOf(section);

        if (index >= 0) {
            completed.delete(index);
        }

        clearReport();
        updateProgress();
        saveDraft();
    }

    fields.forEach(field => {
        field.addEventListener("input", () => responseChanged(field));
        field.addEventListener("change", () => responseChanged(field));
    });

    if (studentName) {
        studentName.addEventListener("input", () => {
            clearReport();
            updateProgress();
            saveDraft();
        });
    }

    /* 07. Practice Knowledge Check Feedback */

    document.querySelectorAll("[data-check-answer]").forEach(button => {
        button.addEventListener("click", () => {
            const question = button.closest("[data-question]");

            if (!question) return;

            const selected = question.querySelector(
                'input[type="radio"]:checked'
            );

            const feedback = question.querySelector(".feedback");

            if (!feedback) return;

            feedback.hidden = false;

            if (!selected) {
                feedback.textContent = "Select an answer first.";
                feedback.className = "feedback feedback-error";
                return;
            }

            const correct = selected.dataset.correct === "true";

            feedback.textContent = correct
                ? "Correct. Well done!"
                : "Review the instructional material and try again.";

            feedback.className = correct
                ? "feedback feedback-success"
                : "feedback feedback-error";
        });
    });

    /* 08. Generate Student Response Report */

    function generateReport() {
        if (!studentName || !studentName.value.trim()) {
            alert("Please enter your full name.");
            if (studentName) studentName.focus();
            return;
        }

        if (completed.size !== sections.length) {
            alert("Complete every lesson section first.");
            return;
        }

        for (let i = 0; i < sections.length; i++) {
            const required = Array.from(
                sections[i].querySelectorAll(
                    "[data-response][required]"
                )
            );

            if (!required.every(hasResponse)) {
                completed.delete(i);
                openSection(i);
                validateSection(sections[i]);
                updateProgress();
                saveDraft();
                return;
            }
        }

        const lessonTitle =
            document.querySelector(".lesson-title")?.textContent.trim()
            || document.title;

        const lessonIdentifier =
            document.querySelector(".lesson-identifier")?.textContent.trim()
            || "";

        const lines = [
            "NCCTC INTERACTIVE LESSON RESPONSE REPORT",
            "========================================",
            "",
            "Student: " + studentName.value.trim(),
            "Lesson: " + lessonTitle,
            "Identifier: " + lessonIdentifier,
            "Report Generated: " + new Date().toLocaleString(),
            "Sections Completed: " + completed.size +
                " of " + sections.length,
            ""
        ];

        sections.forEach((section, index) => {
            const title =
                section.querySelector(".section-title")?.textContent.trim()
                || "Section " + (index + 1);

            lines.push("----------------------------------------");
            lines.push((index + 1) + ". " + title);
            lines.push("");

            section.querySelectorAll("[data-response]").forEach(field => {

                if (field.type === "radio" && !field.checked) return;

                const label =
                    field.dataset.label ||
                    field.name ||
                    field.id ||
                    "Response";

                let answer = field.value.trim();

                if (field.type === "checkbox") {
                    answer = field.checked ? "Yes" : "No";
                }

                lines.push(label + ":");
                lines.push(answer || "Not answered");
                lines.push("");
            });
        });

        lines.push("END OF STUDENT RESPONSE REPORT");
        lines.push("LEARN • APPLY • ACHIEVE");

        if (reportOutput) {
            reportOutput.value = lines.join("\n");
        }

        if (copyButton) copyButton.disabled = false;

        saveDraft();
    }

    if (generateButton) {
        generateButton.addEventListener("click", generateReport);
    }

    /* 09. Copy Report for Canvas Submission */

    if (copyButton) {
        copyButton.addEventListener("click", async () => {
            if (!reportOutput || !reportOutput.value) return;

            try {
                await navigator.clipboard.writeText(
                    reportOutput.value
                );

                alert(
                    "Report copied. Paste it into your Canvas assignment."
                );

            } catch (error) {
                reportOutput.focus();
                reportOutput.select();

                alert(
                    "Press Ctrl+C or Command+C to copy your selected report."
                );
            }
        });
    }

    /* 10. Reset Lesson */

    if (resetButton) {
        resetButton.addEventListener("click", () => {

            const confirmed = confirm(
                "Reset this lesson? All current responses will be erased."
            );

            if (!confirmed) return;

            fields.forEach(field => {
                if (
                    field.type === "checkbox" ||
                    field.type === "radio"
                ) {
                    field.checked = false;
                } else {
                    field.value = "";
                }

                field.classList.remove("invalid-response");
            });

            if (studentName) studentName.value = "";

            document.querySelectorAll(".feedback").forEach(feedback => {
                feedback.textContent = "";
                feedback.hidden = true;
            });

            completed.clear();
            clearReport();

            try {
                sessionStorage.removeItem(storageKey);
            } catch (error) {
                // Continue resetting if storage is unavailable.
            }

            updateProgress();
            openSection(0);

            if (saveStatus) {
                saveStatus.textContent = "Lesson reset.";
            }

            window.scrollTo(0, 0);
        });
    }
/* 10A. Finish Lesson and Clear Responses */

const submissionPanel = document.querySelector(".submission-panel");

if (submissionPanel && resetButton) {

    const finishPanel = document.createElement("div");

    finishPanel.className = "instructions";
    finishPanel.style.marginTop = "25px";

    finishPanel.innerHTML = `
        <h3>Finish Your Lesson</h3>

        <p>After submitting your student response report
        in Canvas, confirm your submission below.</p>

        <label style="display:flex; align-items:flex-start;
                      gap:10px; font-weight:normal;">

            <input type="checkbox"
                   id="confirm-canvas-submission"
                   style="margin-top:6px;">

            <span>I have successfully submitted my
            assignment in Canvas.</span>

        </label>

        <button type="button"
                id="finish-lesson"
                class="btn btn-success btn-full"
                disabled>

            Finish Lesson and Clear Responses

        </button>

        <p id="finish-status"
           role="status"
           aria-live="polite"></p>
    `;

    submissionPanel.appendChild(finishPanel);

    const confirmation = document.getElementById(
        "confirm-canvas-submission"
    );

    const finishButton = document.getElementById(
        "finish-lesson"
    );

    const finishStatus = document.getElementById(
        "finish-status"
    );

    function updateFinishButton() {
        finishButton.disabled =
            !confirmation.checked ||
            completed.size !== sections.length ||
            !reportOutput ||
            !reportOutput.value.trim();
    }

    confirmation.addEventListener(
        "change", updateFinishButton
    );

    if (generateButton) {
        generateButton.addEventListener(
            "click", updateFinishButton
        );
    }

    fields.forEach(field => {
        field.addEventListener("input", () => {
            confirmation.checked = false;
            updateFinishButton();
        });

        field.addEventListener("change", () => {
            confirmation.checked = false;
            updateFinishButton();
        });
    });

    if (studentName) {
        studentName.addEventListener("input", () => {
            confirmation.checked = false;
            updateFinishButton();
        });
    }

    resetButton.addEventListener("click", () => {
        confirmation.checked = false;
        finishStatus.textContent = "";
        updateFinishButton();
    });

    finishButton.addEventListener("click", () => {

        if (finishButton.disabled) return;

        const confirmed = confirm(
            "Have you successfully submitted your report " +
            "in Canvas? Your lesson responses will now " +
            "be permanently cleared from this session."
        );

        if (!confirmed) return;

        fields.forEach(field => {

            if (
                field.type === "checkbox" ||
                field.type === "radio"
            ) {
                field.checked = false;
            } else {
                field.value = "";
            }

            field.classList.remove("invalid-response");
        });

        if (studentName) studentName.value = "";

        document.querySelectorAll(".feedback")
            .forEach(feedback => {
                feedback.textContent = "";
                feedback.hidden = true;
            });

        completed.clear();
        clearReport();

        try {
            sessionStorage.removeItem(storageKey);
        } catch (error) {
            // Continue clearing visible responses.
        }

        confirmation.checked = false;

        updateProgress();
        updateFinishButton();
        openSection(-1);

        if (saveStatus) {
            saveStatus.textContent = "Lesson responses cleared.";
        }

        finishStatus.className =
            "feedback feedback-success";

        finishStatus.textContent =
            "Lesson finished. Your responses have been " +
            "cleared. You may proceed to your next " +
            "Canvas activity.";
    });
}

    /* 11. Initialize Lesson */

    restoreDraft();
    clearReport();
    updateProgress();

    const firstIncomplete = sections.findIndex(
        (section, index) => !completed.has(index)
    );

    openSection(firstIncomplete);

});

/* END OF MASTER INTERACTIVE LESSON ENGINE */
