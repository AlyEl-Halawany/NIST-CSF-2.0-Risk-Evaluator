
export const formatRemediation = (text) => {
    if (!text) return [];
    // Split by number followed by dot (e.g., "1. ", "2. ")
    const parts = text.split(/(?=\d+\.\s)/).map(p => p.trim()).filter(p => p);
    return parts.length > 0 ? parts : [text];
};

export const generateExecutiveSummary = (complianceScore, highRisksCount, worstFunctions = []) => {
    let baseline = "";
    let riskLevel = "";

    // 1. Establish Baseline Statement
    if (complianceScore >= 80) {
        baseline = "strong baseline security posture";
        riskLevel = "low residual risk";
    } else if (complianceScore >= 60) {
        baseline = "moderate security posture";
        riskLevel = "identifiable gaps";
    } else {
        baseline = "developing security posture";
        riskLevel = "significant opportunities for improvement";
    }

    let summary = `The organization displays a ${baseline} with ${riskLevel}.`;

    // 2. Identify Gaps
    if (worstFunctions.length > 0) {
        const gapString = worstFunctions.join(' and ');
        summary += ` However, maturity gaps in ${gapString} represent significant latent vulnerabilities.`;
    } else if (highRisksCount > 0) {
        summary += ` Although the overall score is healthy, there are ${highRisksCount} critical specific risks that require remediation.`;
    } else {
        summary += ` Continued maintenance of these controls is necessary to ensure resilience.`;
    }

    // 3. Strategic Focus / Recommendation
    if (complianceScore < 100) {
        summary += ` Strategic focus on maturing these controls is necessary to align with NIST CSF 2.0 best practices and ensure resilience against evolving threats.`;
    } else {
        summary += ` The organization is well-aligned with NIST CSF 2.0 best practices.`;
    }

    return summary;
};

export const sendReportWebhook = async ({ user, evaluationAnswers, domainMultipliers, nistData }) => {
    // 1. Calculate Metrics
    const answeredControls = Object.keys(evaluationAnswers).length;
    const currentScore = Object.values(evaluationAnswers).reduce((acc, val) => acc + val, 0);
    const maxTotal = answeredControls * 4;
    const overall_score = answeredControls > 0 ? Math.round((currentScore / maxTotal) * 100) : 0;

    // 2. Critical Gaps
    const critical_gaps = nistData.filter(item => {
        const ans = evaluationAnswers[item.subId] || 1;
        const mult = domainMultipliers[item.domain] || 1;
        return ((4 - ans) * mult * item.weight) > 20;
    }).length;

    // 3. Top Risks
    const allRisks = nistData.map(item => {
        const answer = evaluationAnswers[item.subId] || 1;
        const multiplier = domainMultipliers[item.domain] || 1;
        const gap = 4 - answer;
        const riskScore = gap * multiplier * item.weight;
        return { ...item, riskScore, answer };
    }).filter(i => i.answer < 4);

    const sortedRisks = [...allRisks].sort((a, b) => b.riskScore - a.riskScore).slice(0, 10);

    // 4. Payload
    const payload = {
        company_name: user?.name || "Unknown User",
        company_email: user?.email || "",
        business_profile: domainMultipliers,
        overall_score,
        critical_gaps,
        top_risks: sortedRisks
    };

    // 5. Send Request
    try {
        const response = await fetch('http://localhost:5678/webhook/b1191b55-f9f5-4771-bf1b-fb59f4ee962a', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        return response.ok;
    } catch (error) {
        console.error("Webhook Error:", error);
        return false;
    }
};
