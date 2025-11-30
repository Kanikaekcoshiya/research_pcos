/*******************************************************
 * PCOS ASSESSMENT RESULT SCRIPT – FULL & FIXED
 *******************************************************/
document.addEventListener("DOMContentLoaded", () => {

    /*******************************************************
     * 1. CLEAR ALL PREVIOUS ASSESSMENT DATA IF NEW ASSESSMENT
     *******************************************************/
    if (localStorage.getItem("newAssessment") === "true") {
        clearAssessmentData();
        localStorage.removeItem("newAssessment"); // reset the flag
    }

    /*******************************************************
     * 2. DETECTION FLAGS
     *******************************************************/
    const hasHormoneData = localStorage.getItem("hasHormoneData") === "true";
    const hasUltraData =
        localStorage.getItem("ultraScore") !== null &&
        localStorage.getItem("ultraClass") !== null &&
        localStorage.getItem("ultraImageUrl") !== null;

    /*******************************************************
     * 3. LOAD HORMONE DATA
     *******************************************************/
    const hormoneScore = parseInt(localStorage.getItem("pcosScore")) || 0;
    const hormoneRisk = localStorage.getItem("riskLevel");
    const hormoneProb = parseFloat(localStorage.getItem("probability")) || 0;

    /*******************************************************
     * 4. LOAD ULTRASOUND DATA
     *******************************************************/
    const ultraScore = parseInt(localStorage.getItem("ultraScore")) || 0;
    const ultraRisk = localStorage.getItem("ultraRiskLevel");
    const ultraProb = parseFloat(localStorage.getItem("ultraProbability")) || 0;
    const ultraClass = localStorage.getItem("ultraClass");
    const ultraImageUrl = localStorage.getItem("ultraImageUrl");

    /*******************************************************
     * 5. DETERMINE CASE AND DISPLAY RESULTS
     *******************************************************/
    if (hasHormoneData && hasUltraData) {
        showCombinedResults(
            hormoneScore, hormoneRisk, hormoneProb,
            ultraScore, ultraRisk, ultraProb, ultraClass, ultraImageUrl
        );
    } 
    else if (hasHormoneData) {
        showHormoneOnly(hormoneScore, hormoneRisk, hormoneProb);
    } 
    else if (hasUltraData) {
        showUltrasoundOnly(ultraScore, ultraRisk, ultraProb, ultraClass, ultraImageUrl);
    } 
    else {
        alert("No assessment data found. Please complete an assessment first.");
        window.location.href = "assessment.html";
    }

    /*******************************************************
     * 6. RETAKE TEST BUTTON
     *******************************************************/
    const retakeBtn = document.getElementById("retakeTestBtn");
    if (retakeBtn) {
        retakeBtn.addEventListener("click", () => {
            clearAssessmentData();
            window.location.href = "assessment.html";
        });
    }
});

/*******************************************************
 * CLEAR ALL ASSESSMENT DATA FUNCTION
 *******************************************************/
function clearAssessmentData() {
    // Hormone data
    localStorage.removeItem("pcosScore");
    localStorage.removeItem("riskLevel");
    localStorage.removeItem("probability");
    localStorage.removeItem("hasHormoneData");

    // Ultrasound data
    localStorage.removeItem("ultraScore");
    localStorage.removeItem("ultraClass");
    localStorage.removeItem("ultraRiskLevel");
    localStorage.removeItem("ultraProbability");
    localStorage.removeItem("ultraImageUrl");
    localStorage.removeItem("ultraUploaded");
}

/*******************************************************
 * CASE 1 – HORMONE ONLY
 *******************************************************/
function showHormoneOnly(score, riskLevel, probability) {
    document.getElementById("hormoneOnlySection").classList.remove("hidden");

    animateScore("hormoneScoreCircle", score);
    updateRiskBadge("hormoneRiskBadge", score, riskLevel);
    fillHormoneSummary("hormoneSummary", score);
    fillRecommendations(score);
}

/*******************************************************
 * CASE 2 – ULTRASOUND ONLY
 *******************************************************/
function showUltrasoundOnly(score, riskLevel, probability, predictedClass, imageUrl) {
    document.getElementById("ultrasoundOnlySection").classList.remove("hidden");

    if (imageUrl) {
        document.getElementById("ultraImage").src = imageUrl;
        document.getElementById("ultraImagePreview").classList.remove("hidden");
    }

    animateScore("ultraScoreCircle", score);
    updateRiskBadge("ultraRiskBadge", score, riskLevel);

    document.getElementById("ultraPredictedClass").textContent =
        predictedClass === "pcos" ? "PCOS" : "Normal";

    document.getElementById("ultraConfidence").textContent =
        (probability * 100).toFixed(1) + "%";

    fillUltrasoundRecommendations(score);
}

/*******************************************************
 * CASE 3 – BOTH HORMONE + ULTRASOUND
 *******************************************************/
function showCombinedResults(hormoneScore, hormoneRisk, hormoneProb,
                             ultraScore, ultraRisk, ultraProb, ultraClass, imageUrl) {

    document.getElementById("combinedSection").classList.remove("hidden");

    // Ultrasound image
    if (imageUrl) {
        document.getElementById("combinedUltraImage").src = imageUrl;
        document.getElementById("combinedUltraImagePreview").classList.remove("hidden");
    }

    // Hormone score
    document.getElementById("combinedHormoneScore").textContent = hormoneScore + "%";
    updateRiskBadge("combinedHormoneRisk", hormoneScore, hormoneRisk);
    fillHormoneSummary("combinedHormoneSummary", hormoneScore);

    // Ultrasound score
    document.getElementById("combinedUltraScore").textContent = ultraScore + "%";
    updateRiskBadge("combinedUltraRisk", ultraScore, ultraRisk);

    document.getElementById("combinedUltraClass").textContent =
        ultraClass === "pcos" ? "PCOS" : "Normal";
    document.getElementById("combinedUltraConfidence").textContent =
        (ultraProb * 100).toFixed(1) + "%";

    // Combined final score
    const combinedScore = Math.round((hormoneScore + ultraScore) / 2);
    animateScore("combinedScoreCircle", combinedScore);
    updateRiskBadge("combinedRiskBadge", combinedScore, getRiskLevel(combinedScore));

    // Agreement
    const hormonePCOS = hormoneScore >= 50;
    const ultraPCOS = ultraClass === "pcos";
    const agreement = hormonePCOS === ultraPCOS ? "Agree" : "Disagree";

    fillCombinedSummary(combinedScore, agreement, hormoneScore, ultraScore);
    fillCombinedRecommendations(combinedScore, agreement);
}

/*******************************************************
 * UTILITY FUNCTIONS
 *******************************************************/
function animateScore(elementId, finalScore) {
    const circle = document.getElementById(elementId);
    if (!circle) return;

    let count = 0;
    const int = setInterval(() => {
        circle.innerHTML = count + "%";
        if (count >= finalScore) {
            circle.classList.add("pop");
            clearInterval(int);
        }
        count++;
    }, 20);
}

function updateRiskBadge(elementId, score, riskLevel) {
    const badge = document.getElementById(elementId);
    if (!badge) return;

    const risk = riskLevel || getRiskLevel(score);
    badge.textContent = risk + " Risk";

    if (risk === "Low") badge.style.background = "#4CAF50";
    else if (risk === "Moderate") {
        badge.style.background = "#FFC107";
        badge.style.color = "#000";
    }
    else badge.style.background = "#E53935";
}

function getRiskLevel(score) {
    if (score < 30) return "Low";
    if (score < 60) return "Moderate";
    return "High";
}

/*******************************************************
 * SUMMARIES & RECOMMENDATIONS
 *******************************************************/
function fillHormoneSummary(id, score) {
    const el = document.getElementById(id);
    if (!el) return;

    if (score < 30) el.innerHTML = "Your symptoms show minimal PCOS indicators.";
    else if (score < 60) el.innerHTML = "Some patterns indicate mild–moderate PCOS possibility.";
    else el.innerHTML = "Your symptoms strongly align with PCOS indicators.";
}

function fillCombinedSummary(combinedScore, agreement, hormoneScore, ultraScore) {
    const el = document.getElementById("combinedSummary");
    if (!el) return;

    el.innerHTML = "";

    // Container
    const container = document.createElement("div");
    container.style.border = "1px solid #ccc";
    container.style.borderRadius = "10px";
    container.style.padding = "15px";
    container.style.backgroundColor = "#f9f9f9";
    container.style.maxWidth = "500px";

    // Agreement badge
    const badge = document.createElement("div");
    badge.textContent = agreement === "Agree" ? "Assessment Agreement: ✅ AGREE" : "Assessment Agreement: ⚠️ DISAGREE";
    badge.style.fontWeight = "bold";
    badge.style.padding = "8px 12px";
    badge.style.borderRadius = "20px";
    badge.style.display = "inline-block";
    badge.style.marginBottom = "10px";
    badge.style.color = agreement === "Agree" ? "#4CAF50" : "#FFA500";

    container.appendChild(badge);

    // Interpretation
    const interpretation = document.createElement("p");
    interpretation.style.margin = "8px 0";
    interpretation.style.fontSize = "14px";
    interpretation.textContent = agreement === "Agree"
        ? "Hormone and Ultrasound assessments are consistent."
        : "Hormone and Ultrasound assessments differ. Consider further evaluation.";
    container.appendChild(interpretation);

    // Score bars
    const scoreContainer = document.createElement("div");
    scoreContainer.style.display = "flex";
    scoreContainer.style.justifyContent = "space-between";
    scoreContainer.style.marginTop = "10px";

    const hormoneBar = createScoreBar("Hormone", hormoneScore, "#2196F3");
    const ultraBar = createScoreBar("Ultrasound", ultraScore, "#9C27B0");

    scoreContainer.appendChild(hormoneBar);
    scoreContainer.appendChild(ultraBar);

    container.appendChild(scoreContainer);

    // Combined indicator
    const combinedText = document.createElement("p");
    combinedText.style.marginTop = "10px";
    combinedText.style.fontWeight = "bold";
    combinedText.textContent = combinedScore >= 60 ? "Strong indicators of PCOS"
        : combinedScore >= 30 ? "Moderate indicators" : "Low indicators";
    container.appendChild(combinedText);

    el.appendChild(container);
}

function createScoreBar(label, score, color) {
    const wrapper = document.createElement("div");
    wrapper.style.width = "45%";

    const lbl = document.createElement("div");
    lbl.textContent = `${label}: ${score}%`;
    lbl.style.fontSize = "13px";
    lbl.style.marginBottom = "4px";
    wrapper.appendChild(lbl);

    const outer = document.createElement("div");
    outer.style.width = "100%";
    outer.style.height = "12px";
    outer.style.backgroundColor = "#ddd";
    outer.style.borderRadius = "6px";

    const inner = document.createElement("div");
    inner.style.width = score + "%";
    inner.style.height = "100%";
    inner.style.backgroundColor = color;
    inner.style.borderRadius = "6px";

    outer.appendChild(inner);
    wrapper.appendChild(outer);
    return wrapper;
}

function fillRecommendations(score) {
    const list = document.getElementById("recoList");
    if (!list) return;

    list.innerHTML = "";
    let tips = [];
    if (score < 30) tips = ["Maintain balanced diet", "Light exercise", "Track menstrual cycle"];
    else if (score < 60) tips = ["Exercise daily", "Reduce sugar", "Manage stress"];
    else tips = ["Consult gynecologist", "Consider ultrasound", "Follow structured routine"];
    tips.forEach(t => list.innerHTML += `<li><i class="fa-solid fa-check-circle"></i>${t}</li>`);
}

function fillUltrasoundRecommendations(score) {
    const list = document.getElementById("recoList");
    if (!list) return;

    list.innerHTML = "";
    let tips = [];
    if (score < 30) tips = ["Ultrasound appears normal", "Continue routine checkups"];
    else if (score < 60) tips = ["Consult gynecologist", "Consider hormone tests"];
    else tips = ["Strong signs of PCOS", "Immediate consultation recommended"];
    tips.forEach(t => list.innerHTML += `<li><i class="fa-solid fa-check-circle"></i>${t}</li>`);
}

function fillCombinedRecommendations(score, agreement) {
    const list = document.getElementById("recoList");
    if (!list) return;

    list.innerHTML = "";
    let tips = [];
    if (agreement === "Agree" && score >= 60) tips = ["Strong PCOS indicators", "Consult specialist", "Full hormone panel"];
    else if (agreement === "Agree") tips = ["Moderate indicators", "Track symptoms"];
    else tips = ["Disagreement in results", "Medical check recommended"];
    tips.forEach(t => list.innerHTML += `<li><i class="fa-solid fa-check-circle"></i>${t}</li>`);
}
