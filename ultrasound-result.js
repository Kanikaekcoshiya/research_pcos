document.addEventListener("DOMContentLoaded", () => {
    // Get results from localStorage
    const score = parseInt(localStorage.getItem("ultraScore")) || 0;
    const probability = parseFloat(localStorage.getItem("ultraProbability")) || 0;
    const riskLevel = localStorage.getItem("ultraRiskLevel") || "Unknown";
    const predictedClass = localStorage.getItem("ultraClass") || "unknown";
    const imageUrl = localStorage.getItem("ultraImageUrl");

    // Display uploaded image
    if (imageUrl) {
        const imagePreview = document.getElementById("imagePreview");
        const ultraImage = document.getElementById("ultraImage");
        ultraImage.src = imageUrl;
        imagePreview.classList.remove("hidden");
    } else {
        document.getElementById("imagePreview").style.display = "none";
    }

    // Animate score
    animateScore(score);
    
    // Update risk badge
    updateRisk(riskLevel);
    
    // Update summary
    fillSummary(score, predictedClass);
    
    // Update details
    updateDetails(probability, predictedClass);
    
    // Fill recommendations
    fillRecommendations(score);
});

/* Score Animation */
function animateScore(finalScore) {
    const circle = document.getElementById("scoreCircle");
    let count = 0;

    const interval = setInterval(() => {
        circle.innerHTML = count + "%";
        if (count >= finalScore) {
            circle.classList.add("pop");
            clearInterval(interval);
        }
        count++;
    }, 20);
}

/* Risk Level Badge */
function updateRisk(riskLevel) {
    const risk = document.getElementById("riskLevel");

    switch (riskLevel) {
        case "Low":
            risk.innerHTML = "Low Risk";
            risk.style.background = "#4CAF50";
            break;
        case "Moderate":
            risk.innerHTML = "Moderate Risk";
            risk.style.background = "#FFC107";
            risk.style.color = "#000";
            break;
        case "High":
            risk.innerHTML = "High Risk";
            risk.style.background = "#E53935";
            break;
        default:
            risk.innerHTML = "Unknown";
            risk.style.background = "#9E9E9E";
    }
}

/* Summary text */
function fillSummary(score, predictedClass) {
    const summary = document.getElementById("summaryText");
    const classText = predictedClass === "pcos" ? "PCOS" : "Normal";

    if (score < 30) {
        summary.innerHTML = `The ultrasound analysis indicates <strong>${classText}</strong> patterns with low probability of PCOS. The image appears within normal range.`;
    } else if (score < 60) {
        summary.innerHTML = `The ultrasound analysis shows <strong>${classText}</strong> patterns with moderate indicators. Some features may suggest PCOS, but further clinical evaluation is recommended.`;
    } else {
        summary.innerHTML = `The ultrasound analysis strongly indicates <strong>${classText}</strong> patterns with high probability of PCOS. Multiple features align with PCOS characteristics. A clinical consultation is highly recommended.`;
    }
}

/* Update details */
function updateDetails(probability, predictedClass) {
    const predictedClassEl = document.getElementById("predictedClass");
    const confidenceEl = document.getElementById("confidence");

    predictedClassEl.textContent = predictedClass === "pcos" ? "PCOS" : "Normal";
    predictedClassEl.style.color = predictedClass === "pcos" ? "#E53935" : "#4CAF50";
    confidenceEl.textContent = (probability * 100).toFixed(1) + "%";
}

/* Recommendations List */
function fillRecommendations(score) {
    const list = document.getElementById("recoList");
    list.innerHTML = "";

    let tips = [];

    if (score < 30) {
        tips = [
            "Your ultrasound appears within normal range.",
            "Continue regular health checkups and monitoring.",
            "Maintain a healthy lifestyle with balanced diet and exercise.",
            "Track your menstrual cycle regularly."
        ];
    } else if (score < 60) {
        tips = [
            "Schedule a consultation with a gynecologist for detailed evaluation.",
            "Consider additional hormone level testing (FSH, LH, AMH).",
            "Follow a structured exercise routine (30-45 mins daily).",
            "Reduce sugar and processed food consumption.",
            "Monitor your symptoms and cycle changes closely."
        ];
    } else {
        tips = [
            "Immediately consult a gynecologist for comprehensive PCOS evaluation.",
            "Request complete hormone panel testing (FSH, LH, AMH, Testosterone).",
            "Consider transvaginal ultrasound for detailed ovarian assessment.",
            "Follow a PCOS-specific diet (low glycemic index, anti-inflammatory).",
            "Engage in regular physical activity (cardio + strength training).",
            "Discuss medication options with your healthcare provider if needed.",
            "Join a PCOS support group for lifestyle management tips."
        ];
    }

    tips.forEach(t => {
        const li = document.createElement("li");
        li.innerHTML = `<i class="fa-solid fa-check-circle" style="color: #00796b; margin-right: 8px;"></i>${t}`;
        list.appendChild(li);
    });
}

