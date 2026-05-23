# NIST CSF 2.0 Auto Evaluator - Project Proposal

## Project Title
**NIST CSF 2.0 Auto Evaluator: Automated Cybersecurity Compliance Assessment and Risk Management Platform**

## Team Members
- **Aly ElHalawany**
- **Hamza Azzam**

---

## Problem Statement

Organizations face significant challenges in maintaining cybersecurity compliance with the NIST Cybersecurity Framework (CSF) 2.0. Manual assessment processes are:

- **Time-consuming**: Traditional compliance assessments require weeks or months of manual review
- **Error-prone**: Human evaluation of hundreds of security controls leads to inconsistencies
- **Resource-intensive**: Organizations need specialized cybersecurity experts to conduct assessments
- **Difficult to track**: Monitoring compliance over time and identifying trends is challenging
- **Reactive rather than proactive**: Manual processes don't provide real-time risk visibility

These challenges leave organizations vulnerable to cyber threats and non-compliant with industry standards, potentially resulting in security breaches, regulatory penalties, and reputational damage.

---

## Selected Domain

**GRC (Governance, Risk, and Compliance)** with strong emphasis on **IR (Information Risk Management)**

This project addresses the critical intersection of governance, risk management, and compliance in cybersecurity, specifically focusing on:
- Automated compliance assessment against NIST CSF 2.0 framework
- Real-time risk identification and quantification
- Asset-based threat modeling and vulnerability management
- Continuous monitoring and compliance tracking

---

## Proposed Features

### 1. **Business Profile Setup**
- Interactive questionnaire to assess organizational risk profile
- Domain-specific risk multiplier calculation
- Customized assessment based on business context

### 2. **Automated NIST CSF 2.0 Evaluation**
- Comprehensive assessment of all 6 NIST CSF functions (GOVERN, IDENTIFY, PROTECT, DETECT, RESPOND, RECOVER)
- 100+ security control questions with guidance tooltips
- Real-time compliance scoring and gap analysis
- Quick assessment mode for rapid evaluations

### 3. **Asset Management & Risk Assessment**
- Complete asset inventory management (hardware, software, data, personnel)
- Asset criticality classification
- CSV import/export functionality for bulk asset management
- Asset-specific threat and vulnerability tracking

### 4. **AI-Powered Threat Analysis**
- Automated vulnerability detection using AI analysis
- Webhook integration for external security intelligence
- Threat categorization (cyber, physical, human, system)
- Likelihood and impact assessment

### 5. **Risk Calculation & Prioritization**
- Automated risk scoring based on likelihood × impact
- Risk level classification (Critical, High, Medium, Low)
- Asset criticality adjustment for risk levels
- Risk matrix visualization (5×5 heatmap)

### 6. **Interactive Dashboard**
- Real-time compliance score visualization
- Executive summary generation
- Historical trend analysis
- Top risky assets identification
- Critical risk alerts

### 7. **Comprehensive Risk Review**
- Detailed gap analysis with remediation steps
- NIST CSF function-based risk breakdown
- Recommended actions for each identified risk
- Actionable remediation roadmap

### 8. **Reporting & Analytics**
- Compliance trend charts
- Risk distribution analysis
- Assessment history tracking
- Export capabilities for audit purposes

---

## Tools/Technologies to be Used

### **Frontend Technologies**
- **React 19.2.3**: Modern UI framework for building interactive interfaces
- **Vite 7.3.0**: Fast build tool and development server
- **TailwindCSS 4.1.18**: Utility-first CSS framework for responsive design
- **Framer Motion 12.23.26**: Animation library for smooth UI transitions
- **Recharts 3.6.0**: Data visualization library for charts and graphs
- **Lucide React 0.562.0**: Icon library for consistent UI elements
- **React Router DOM 7.11.0**: Client-side routing

### **Data Processing**
- **XLSX 0.18.5**: Excel file parsing for NIST CSF data and asset imports
- **JavaScript ES6+**: Modern JavaScript for business logic

### **Development Tools**
- **PostCSS 8.5.6**: CSS processing
- **Autoprefixer 10.4.23**: CSS vendor prefixing
- **ESLint**: Code quality and consistency

### **Data Storage**
- **LocalStorage**: Client-side data persistence
- **Context API**: State management across components

### **External Integrations**
- **Webhook API**: Integration with external threat intelligence systems
- **CSV Import/Export**: Data interchange with other security tools

### **Framework & Standards**
- **NIST Cybersecurity Framework 2.0**: Core compliance framework
- **Risk Management Methodologies**: Industry-standard risk calculation formulas

---

## Project Architecture

```
Frontend (React + Vite)
    ↓
Context API (State Management)
    ↓
Data Processing Layer (NIST CSF Parser, Risk Calculator)
    ↓
LocalStorage (Persistence) + External Webhooks (AI Analysis)
```

---

## Expected Outcomes

1. **Reduced Assessment Time**: From weeks to hours for complete NIST CSF 2.0 compliance evaluation
2. **Improved Accuracy**: Automated calculations eliminate human error in risk scoring
3. **Better Visibility**: Real-time dashboard provides instant compliance status
4. **Actionable Insights**: Automated remediation recommendations guide security improvements
5. **Continuous Monitoring**: Track compliance trends over time
6. **Cost Savings**: Reduce dependency on external consultants for compliance assessments

---

## Project Timeline

- **Phase 1**: Business profile and NIST CSF evaluation engine ✓
- **Phase 2**: Asset management and threat modeling ✓
- **Phase 3**: AI-powered vulnerability analysis ✓
- **Phase 4**: Dashboard and reporting ✓
- **Phase 5**: Testing and refinement (Current)
- **Phase 6**: Documentation and deployment

---

**Submission Date**: December 6, 2025  
**Project Domain**: GRC (Governance, Risk, and Compliance) / IR (Information Risk Management)
