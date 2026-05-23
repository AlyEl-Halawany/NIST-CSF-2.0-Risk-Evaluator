---
marp: true
theme: default
paginate: true
backgroundColor: #0f172a
color: #e2e8f0
style: |
  section {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    padding: 80px 100px 100px 100px;
  }
  h1 {
    color: #60a5fa;
    font-size: 2em;
    font-weight: 700;
    text-shadow: 0 0 20px rgba(96, 165, 250, 0.3);
    margin-bottom: 20px;
  }
  h2 {
    color: #3b82f6;
    font-size: 1.4em;
    border-bottom: 3px solid #3b82f6;
    padding-bottom: 8px;
    margin-bottom: 20px;
  }
  h3 {
    color: #60a5fa;
    font-size: 1.1em;
    margin-bottom: 12px;
  }
  strong {
    color: #93c5fd;
  }
  ul {
    font-size: 0.9em;
    line-height: 1.6;
  }
  li {
    margin: 8px 0;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 30px;
  }
  .highlight {
    background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%);
    padding: 15px 20px;
    border-radius: 12px;
    margin: 15px 0;
    font-size: 0.9em;
  }
  .stat-box {
    background: rgba(59, 130, 246, 0.1);
    border: 2px solid #3b82f6;
    border-radius: 12px;
    padding: 15px;
    text-align: center;
    margin: 10px 0;
  }
  .stat-number {
    font-size: 2em;
    color: #60a5fa;
    font-weight: 700;
  }
---

<!-- _class: lead -->

# NIST CSF 2.0 Auto Evaluator

## Automated Cybersecurity Compliance

<br/>

**Aly ElHalawany • Hamza Azzam**

GRC (Governance, Risk, and Compliance)

---

# The Problem

<div class="columns">
<div>

⏰ **Time-Consuming**
Weeks of manual work

❌ **Error-Prone**
Human inconsistencies

💰 **Resource-Intensive**
Requires experts

</div>
<div>

📊 **No Visibility**
Hard to track progress

🔄 **Reactive**
Not proactive

🚨 **Impact**
Breaches & penalties

</div>
</div>

---

# Our Solution

✅ Automated **100+ NIST controls**

📊 Real-time **compliance scoring**

🎯 **Asset-based** threat modeling

🤖 **AI-powered** vulnerability detection

📈 **Executive dashboards**

---

# NIST Framework 2.0

<div class="columns">
<div>

1. **GOVERN**
2. **IDENTIFY**
3. **PROTECT**

</div>
<div>

4. **DETECT**
5. **RESPOND**
6. **RECOVER**

</div>
</div>

<div class="highlight">
Automated evaluation across all 6 functions
</div>

---

# System Architecture

<div class="columns">
<div>

### Frontend
React 19
Vite 7
TailwindCSS 4

### Data
Recharts
XLSX Parser

</div>
<div>

### State
Context API
LocalStorage

### Integration
Webhook API

</div>
</div>

---

# Business Profile Setup

### Customized Risk Assessment

Interactive questionnaire

Domain-specific questions

Risk multiplier calculation (1.2x - 2.5x)

Tailored to your organization

---

# NIST Evaluation

### 100+ Security Controls

5-level maturity scale (0-4)

Contextual guidance tooltips

Real-time compliance scoring

Prioritized gap analysis

---

# Scoring Methodology

```
Compliance = (Current / Max) × 100

Gap = (Max - Current) × Multiplier × Weight
```

<div class="stat-box">
Intelligent, automated calculations
</div>

---

# Asset Management

### Complete Inventory

Hardware • Software • Data • Personnel

Criticality classification

Business value assessment

CSV import/export

---

# Threat Modeling

<div class="columns">
<div>

### Categories
Cyber
Physical
Human
System

</div>
<div>

### Scoring
Likelihood (1-5)
Impact (1-5)
**Risk = L × I**

</div>
</div>

---

# AI-Powered Analysis

Automated vulnerability detection

External webhook integration

Intelligent threat mapping

Latest threat intelligence

---

# Interactive Dashboard

<div class="columns">
<div>

📊 Compliance Score
🚨 Critical Risks
✅ Progress Tracking

</div>
<div>

📈 Trend Charts
🎯 Risk Matrix
🔝 Top Risks

</div>
</div>

---

# Risk Classification

<div class="stat-box">
<div class="stat-number">≥20</div>
<strong>CRITICAL</strong> - Immediate
</div>

**HIGH (15-19)** - 30 days
**MEDIUM (8-14)** - 90 days
**LOW (<8)** - Monitor

---

# Risk Review

Function-level breakdown

Control-specific gaps

Weighted prioritization

Automated remediation steps

---

<!-- _class: lead -->

# Live Demo

---

# Demo Flow

1. ✅ Login & Setup
2. ✅ Business Profile
3. ✅ Dashboard
4. ✅ NIST Evaluation
5. ✅ Asset Management
6. ✅ Risk Review

---

# Results & Impact

<div class="columns">
<div>

<div class="stat-box">
<div class="stat-number">⏱️</div>
<strong>Weeks → Hours</strong>
</div>

</div>
<div>

💰 Reduced costs
🔍 Better visibility
📊 Data-driven
🔄 Continuous

</div>
</div>

---

# Key Benefits

Enterprise-grade compliance for all

Automated, consistent assessments

Real-time visibility

Proactive risk management

Actionable insights

---

# Future Enhancements

☁️ Backend infrastructure

👥 Multi-user collaboration

📊 Advanced analytics

🔗 Enterprise integrations

🤖 Machine learning

---

# Conclusion

<div class="highlight">

✅ Rigorous framework
🤖 Intelligent automation
📊 Data-driven insights
🎯 Actionable guidance

</div>

Transforming compliance into a continuous process

---

<!-- _class: lead -->

# Questions?

<br/>

**Aly ElHalawany • Hamza Azzam**

NIST CSF 2.0 Auto Evaluator

---

# Q&A

**Q: Industry standards?**
ISO 31000 & NIST SP 800-30

**Q: Integrations?**
Webhooks now, more planned

**Q: Assessment time?**
2-4 hours initial, real-time ongoing
