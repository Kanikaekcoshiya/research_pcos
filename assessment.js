/* ======================
   STEP LOGIC
======================= */

let currentStep = 1;
const totalSteps = 5;

const steps = document.querySelectorAll(".step");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const API_BASE_URL = (() => {
    const origin = window.location.origin;
    if (!origin || origin === "null" || origin.startsWith("file")) {
        return "http://localhost:3000";
    }
    return origin;
})();
const ASSESSMENT_ENDPOINT = `${API_BASE_URL}/api/predict`;
const IMAGE_ENDPOINT = `${API_BASE_URL}/api/predict-image`;

function showStep(step) {
    steps.forEach(s => s.classList.remove("active"));
    document.getElementById(`step${step}`).classList.add("active");

    progressBar.style.width = ((step - 1) / (totalSteps - 1)) * 100 + "%";
    progressText.innerText = `Step ${step} of ${totalSteps}`;
}

document.querySelectorAll(".next-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        if (currentStep < totalSteps) currentStep++;
        showStep(currentStep);
    });
});

document.querySelectorAll(".prev-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        if (currentStep > 1) currentStep--;
        showStep(currentStep);
    });
});

showStep(1);


/* ======================
   BMI CALCULATION
======================= */

const weightInput = document.getElementById("weight");
const heightInput = document.getElementById("height");
const bmiValue = document.getElementById("bmiValue");

function calculateBMI() {
    let w = parseFloat(weightInput.value);
    let h = parseFloat(heightInput.value) / 100;

    if (w > 0 && h > 0) {
        let bmi = (w / (h * h)).toFixed(1);
        bmiValue.textContent = bmi;
    }
}

weightInput.addEventListener("input", calculateBMI);
heightInput.addEventListener("input", calculateBMI);


/* ======================
   MENSTRUAL EXTRA FIELDS
======================= */

const extraFields = document.getElementById("extraFields");

document.querySelectorAll("input[name='cycle']").forEach(radio => {
    radio.addEventListener("change", () => {
        if (radio.value === "Irregular") {
            extraFields.classList.remove("hidden");
        } else {
            extraFields.classList.add("hidden");
        }
    });
});


/* ======================
   FILE UPLOAD PREVIEW
======================= */

const uploadBox = document.getElementById("uploadBox");
const uploadInput = document.getElementById("uploadInput");
const previewImg = document.getElementById("previewImg");
const uploadFileName = document.getElementById("uploadFileName");

// Document upload elements
const documentUploadBox = document.getElementById("documentUploadBox");
const documentInput = document.getElementById("documentInput");
const documentList = document.getElementById("documentList");

let uploadedDocuments = [];

// Ultrasound image upload
if (uploadBox) {
    uploadBox.addEventListener("click", () => uploadInput.click());
}

if (uploadInput) {
    uploadInput.addEventListener("change", () => {
        const file = uploadInput.files[0];
        if (file) {
            previewImg.src = URL.createObjectURL(file);
            previewImg.classList.remove("hidden");
            uploadFileName.textContent = `Selected: ${file.name}`;
            uploadFileName.classList.remove("hidden");
        } else {
            previewImg.classList.add("hidden");
            uploadFileName.classList.add("hidden");
        }
    });
}

// Document upload handling
if (documentUploadBox) {
    documentUploadBox.addEventListener("click", () => documentInput.click());
}

if (documentInput) {
    documentInput.addEventListener("change", (e) => {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            if (!uploadedDocuments.find(doc => doc.name === file.name && doc.size === file.size)) {
                uploadedDocuments.push(file);
            }
        });
        updateDocumentList();
    });
}

function updateDocumentList() {
    if (!documentList) return;
    
    if (uploadedDocuments.length === 0) {
        documentList.classList.add("hidden");
        return;
    }
    
    documentList.classList.remove("hidden");
    documentList.innerHTML = "";
    
    uploadedDocuments.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "document-item";
        
        const nameDiv = document.createElement("div");
        nameDiv.className = "document-item-name";
        nameDiv.innerHTML = `<i class="fa-solid fa-file"></i> <span>${file.name}</span>`;
        
        const removeBtn = document.createElement("button");
        removeBtn.className = "document-item-remove";
        removeBtn.innerHTML = "×";
        removeBtn.onclick = () => {
            uploadedDocuments.splice(index, 1);
            updateDocumentList();
        };
        
        item.appendChild(nameDiv);
        item.appendChild(removeBtn);
        documentList.appendChild(item);
    });
}

// Removed separate ultrasound prediction handler - now handled in submit button


/* ======================
   SUBMIT BUTTON - HANDLES BOTH HORMONE & ULTRASOUND
======================= */

document.querySelector(".submit-btn").addEventListener("click", async () => {
    // Check what user has provided
    const hasHormoneData = document.getElementById("age").value && 
                          document.getElementById("weight").value && 
                          document.getElementById("height").value;
    const hasUltraImage = uploadInput && uploadInput.files && uploadInput.files.length > 0;
    const ultraFile = hasUltraImage ? uploadInput.files[0] : null;

    // At least one must be provided
    if (!hasHormoneData && !hasUltraImage) {
        alert("Please fill in the assessment form or upload an ultrasound image (or both).");
        if (!hasHormoneData) {
            showStep(1);
        } else {
            showStep(5);
        }
        return;
    }

    // Validate hormone data if provided
    if (hasHormoneData) {
        if (!document.querySelector("input[name='cycle']:checked")) {
            alert("Please select your cycle regularity in Step 2.");
            showStep(2);
            return;
        }

        const exerciseFreq = document.getElementById("exerciseFrequency").value;
        const dietType = document.getElementById("dietType").value;
        const sleepHours = document.getElementById("sleepHours").value;

        if (!exerciseFreq || !dietType || !sleepHours) {
            alert("Please fill in all lifestyle details in Step 4.");
            showStep(4);
            return;
        }
    }

    // Show loading state
    const submitBtn = document.querySelector(".submit-btn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Processing...";
    submitBtn.disabled = true;

    try {
        let hormoneResult = null;
        let ultraResult = null;

        // Process hormone data if provided
        if (hasHormoneData) {
            const assessmentData = {
                age: document.getElementById("age").value,
                weight: document.getElementById("weight").value,
                height: document.getElementById("height").value,
                cycle: document.querySelector("input[name='cycle']:checked")?.value || "Regular",
                cycleDuration: document.getElementById("cycleDuration")?.value || 28,
                cycleGap: document.getElementById("cycleGap")?.value || 0,
                symptoms: Array.from(document.querySelectorAll(".symptom-checkbox:checked"))
                    .map(cb => cb.value),
                exerciseFrequency: document.getElementById("exerciseFrequency").value,
                dietType: document.getElementById("dietType").value,
                sleepHours: document.getElementById("sleepHours").value
            };

            const response = await fetch(ASSESSMENT_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(assessmentData)
            });

            if (!response.ok) {
                throw new Error(`Hormone assessment error: ${response.status}`);
            }

            hormoneResult = await response.json();
            if (!hormoneResult.success) {
                throw new Error(hormoneResult.error || "Hormone prediction failed");
            }

            // Store hormone results
            localStorage.setItem("pcosScore", hormoneResult.score);
            localStorage.setItem("riskLevel", hormoneResult.riskLevel);
            localStorage.setItem("probability", hormoneResult.probability);
            localStorage.setItem("hasHormoneData", "true");
        }

        // Process ultrasound image if provided
        if (hasUltraImage && ultraFile) {
            const formData = new FormData();
            formData.append("image", ultraFile);

            const response = await fetch(IMAGE_ENDPOINT, {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Ultrasound error: ${response.status}`);
            }

            ultraResult = await response.json();
            if (!ultraResult.success) {
                throw new Error(ultraResult.error || "Ultrasound prediction failed");
            }

            // Store ultrasound results
            localStorage.setItem("ultraProbability", ultraResult.probability);
            localStorage.setItem("ultraScore", ultraResult.score);
            localStorage.setItem("ultraRiskLevel", ultraResult.riskLevel);
            localStorage.setItem("ultraClass", ultraResult.predictedClass);
            localStorage.setItem("hasUltraData", "true");
            
            // Store image preview URL
            const imageUrl = URL.createObjectURL(ultraFile);
            localStorage.setItem("ultraImageUrl", imageUrl);
        }

        // Redirect based on what was processed
        if (hasHormoneData && hasUltraImage) {
            // Both - go to combined results
            window.location.href = "result.html";
        } else if (hasHormoneData && !hasUltraImage) {
            // Only hormone - go to result page (will show hormone only)
            window.location.href = "result.html";
        } else if (!hasHormoneData && hasUltraImage) {
            // Only ultrasound - go to ultrasound-only results
            window.location.href = "ultrasound-result.html";
        }

    } catch (error) {
        console.error("Error submitting assessment:", error);
        alert(`Error: ${error.message}\n\nPlease make sure the backend server is running on port 3000.`);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});
