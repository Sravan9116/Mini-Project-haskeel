let truthChart;
let fairnessRing;
let pieChart;
let decisionRing;
let rationRing;

/* ================= TRUTHLENS ================= */

async function checkTruth() {

    let text = document.getElementById("truthInput").value.trim();

    if (!text) {
        alert("Please enter text.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/truthlens", {
            method: "POST",
            body: text
        });

        const data = await response.json();

        document.getElementById("truthExplain").innerText =
            "Trust Score: " + data.trustScore + "%\n\n" +
            data.explanation;

        if (truthChart) truthChart.destroy();

        truthChart = new Chart(document.getElementById("truthChart"), {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [data.trustScore, 100 - data.trustScore],
                    backgroundColor: ['#00f5ff', '#222']
                }]
            },
            options: {
                cutout: '70%',
                plugins: { legend: { display: false } }
            }
        });

    } catch (err) {
        console.error(err);
        alert("Backend not connected.");
    }
}

/* ================= FAIRSPLIT ================= */

async function fairSplit() {

    let incomesRaw = document.getElementById("incomeInput").value.trim();
    let totalExpense = document.getElementById("expenseInput").value;

    if (!incomesRaw || !totalExpense) {
        alert("Please fill all FairSplit fields.");
        return;
    }

    let incomes = incomesRaw.split(",").map(n => Number(n.trim()));

    if (incomes.some(isNaN)) {
        alert("Invalid income values.");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/fairsplit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                incomes: incomes,
                totalExpense: Number(totalExpense)
            })
        });

        const data = await response.json();

        // Clear structured explanation
        document.getElementById("fairExplain").innerText =
            "Total Expense: ₹" + Number(totalExpense).toFixed(2) +
            "\n\nIndividual Contributions:\n" +
            data.contributions.map((val, i) =>
                "Member " + (i + 1) + ": ₹" + val.toFixed(2)
            ).join("\n") +
            "\n\nFairness Index: " + data.fairnessIndex.toFixed(2) +
            "\n\nAnalysis:\n" + data.explanation;

        // Fairness Ring
        if (fairnessRing) fairnessRing.destroy();

        fairnessRing = new Chart(document.getElementById("fairnessRing"), {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [
                        data.fairnessIndex * 100,
                        100 - data.fairnessIndex * 100
                    ],
                    backgroundColor: ['#ff00c8', '#222']
                }]
            },
            options: {
                cutout: '70%',
                plugins: { legend: { display: false } }
            }
        });

        // Pie Chart
        if (pieChart) pieChart.destroy();

        pieChart = new Chart(document.getElementById("pieChart"), {
            type: 'pie',
            data: {
                labels: incomes.map((_, i) => "Member " + (i + 1)),
                datasets: [{
                    data: data.contributions,
                    backgroundColor: [
                        '#00f5ff',
                        '#ff00c8',
                        '#00ff94',
                        '#ffcc00',
                        '#ff5733',
                        '#845EC2'
                    ]
                }]
            }
        });

    } catch (err) {
        console.error(err);
        alert("Backend not connected.");
    }
}

/* ================= DECISION HELPER ================= */

function analyzeDecision() {

    let pros = Number(document.getElementById("prosScore").value);
    let cons = Number(document.getElementById("consScore").value);
    let risk = Number(document.getElementById("riskScore").value);

    if (isNaN(pros) || isNaN(cons) || isNaN(risk)) {
        alert("Please fill all Decision fields properly.");
        return;
    }

    let netBenefit = pros - cons;
    let riskImpact = risk * 0.5;
    let finalScore = netBenefit - riskImpact;

    let recommendation;
    let clarity;

    if (finalScore >= 5) {
        recommendation = "Highly Recommended";
        clarity = "Benefits strongly outweigh the risks.";
    }
    else if (finalScore >= 2) {
        recommendation = "Proceed with Caution";
        clarity = "Moderate benefits but risk must be monitored.";
    }
    else {
        recommendation = "Reconsider Decision";
        clarity = "Risks may outweigh benefits.";
    }

    document.getElementById("decisionExplain").innerText =
        "Pros Score: " + pros +
        "\nCons Score: " + cons +
        "\nRisk Level: " + risk +
        "\n\nNet Benefit: " + netBenefit.toFixed(2) +
        "\nRisk Impact: " + riskImpact.toFixed(2) +
        "\nFinal Decision Score: " + finalScore.toFixed(2) +
        "\n\nRecommendation: " + recommendation +
        "\nExplanation: " + clarity;

    let percentage = Math.max(0, Math.min(100, finalScore * 10));

    if (decisionRing) decisionRing.destroy();

    decisionRing = new Chart(document.getElementById("decisionRing"), {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percentage, 100 - percentage],
                backgroundColor: ['#00ff94', '#222']
            }]
        },
        options: {
            cutout: '70%',
            plugins: { legend: { display: false } }
        }
    });
}

/* ================= SMART RATION ================= */

function calculateRation() {

    let budget = Number(document.getElementById("budget").value);
    let family = Number(document.getElementById("familySize").value);

    if (isNaN(budget) || isNaN(family) || family <= 0) {
        alert("Please enter valid ration details.");
        return;
    }

    let perPerson = budget / family;

    let plan;

    if (perPerson >= 4000) {
        plan =
            "Monthly Ration Plan:\n" +
            "- Rice / Wheat: 10kg per person\n" +
            "- Vegetables: Weekly fresh supply\n" +
            "- Fruits: 3 times per week\n" +
            "- Protein: Eggs / Dal daily\n" +
            "- Milk: Daily\n" +
            "- Savings possible.";
    }
    else if (perPerson >= 2500) {
        plan =
            "Budget Balanced Plan:\n" +
            "- Rice / Wheat: 8kg per person\n" +
            "- Vegetables: Weekly basic supply\n" +
            "- Dal: Alternate days\n" +
            "- Eggs: 3–4 times per week\n" +
            "- Limited fruits.";
    }
    else {
        plan =
            "Essential Survival Plan:\n" +
            "- Focus on rice/wheat\n" +
            "- Limited dal\n" +
            "- Seasonal vegetables\n" +
            "- Avoid luxury items\n" +
            "- Consider government ration schemes.";
    }

    document.getElementById("rationExplain").innerText =
        "Total Budget: ₹" + budget +
        "\nFamily Members: " + family +
        "\nPer Person Budget: ₹" + perPerson.toFixed(2) +
        "\n\n" + plan;

    let percentage = Math.min(100, perPerson / 50);

    if (rationRing) rationRing.destroy();

    rationRing = new Chart(document.getElementById("rationRing"), {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percentage, 100 - percentage],
                backgroundColor: ['#ffcc00', '#222']
            }]
        },
        options: {
            cutout: '70%',
            plugins: { legend: { display: false } }
        }
    });
}