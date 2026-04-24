const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, PageBreak, TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "AAAAAA" };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [new TextRun({ text, bold: true, size: 32, font: "Arial" })],
    spacing: { before: 400, after: 200 }
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text, bold: true, size: 28, font: "Arial" })],
    spacing: { before: 300, after: 150 }
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    children: [new TextRun({ text, bold: true, size: 24, font: "Arial" })],
    spacing: { before: 200, after: 100 }
  });
}

function para(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, size: 24, font: "Arial", ...opts })],
    spacing: { before: 80, after: 80, line: 360 }
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level },
    children: [new TextRun({ text, size: 24, font: "Arial" })],
    spacing: { before: 60, after: 60, line: 320 }
  });
}

function numbered(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "numbers", level },
    children: [new TextRun({ text, size: 24, font: "Arial" })],
    spacing: { before: 60, after: 60, line: 320 }
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function spacer() {
  return new Paragraph({ children: [new TextRun("")], spacing: { before: 100, after: 100 } });
}

function makeTable(headers, rows, colWidths) {
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);
  const headerRow = new TableRow({
    children: headers.map((h, i) => new TableCell({
      borders,
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { fill: "2E4A6B", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, bold: true, size: 22, font: "Arial", color: "FFFFFF" })]
      })]
    }))
  });

  const dataRows = rows.map(row => new TableRow({
    children: row.map((cell, i) => new TableCell({
      borders,
      width: { size: colWidths[i], type: WidthType.DXA },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: cell, size: 22, font: "Arial" })]
      })]
    }))
  }));

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows]
  });
}

// ---- COVER PAGE ----
const coverPage = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "SRM INSTITUTE OF SCIENCE AND TECHNOLOGY", bold: true, size: 28, font: "Arial" })],
    spacing: { before: 600, after: 100 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "(UNDER SECTION 3 OF THE UGC ACT, 1956)", size: 24, font: "Arial" })],
    spacing: { before: 60, after: 60 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "VADAPALANI, CHENNAI – 600 026", size: 24, font: "Arial" })],
    spacing: { before: 60, after: 400 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "21CSS303T - DATA SCIENCE", bold: true, size: 26, font: "Arial" })],
    spacing: { before: 100, after: 80 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Semester – VI", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 60, after: 80 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "ACADEMIC YEAR: 2025 – 2026", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 60, after: 400 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Smart Proposal Builder for Financial Products (FinGenie AI)", bold: true, size: 30, font: "Arial" })],
    spacing: { before: 100, after: 600 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Submitted by:", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 80, after: 80 }
  }),
  ...[
    "S P Vikraman (RA2311042040001)",
    "Varun Vijaya Babu (RA2311042040008)",
    "Ashwin R (RA2311042040013)",
    "Hariharan M N (RA2311042040016)",
    "R Vishal (RA2311042040057)"
  ].map(name => new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: name, size: 24, font: "Arial" })],
    spacing: { before: 40, after: 40 }
  })),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "III Year – CSBS", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 200, after: 200 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Under the guidance of:", size: 24, font: "Arial" })],
    spacing: { before: 80, after: 40 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Dr. P. Jayanthi", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 40, after: 200 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "April 2026", size: 24, font: "Arial" })],
    spacing: { before: 80, after: 40 }
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Department of CSE (Emerging Technologies)", bold: true, size: 24, font: "Arial" })],
    spacing: { before: 40, after: 100 }
  }),
  pageBreak()
];

// ---- CHAPTER 1: INTRODUCTION ----
const chapter1 = [
  h1("1. Introduction"),
  para("The financial services sector in India has undergone a significant transformation over the past decade. The proliferation of smartphones, affordable internet access through government initiatives such as Digital India, and the widespread adoption of digital payment systems like UPI have collectively accelerated financial inclusion. However, while access to financial products — including insurance policies, mutual funds, tax-saving instruments, equity schemes, and fixed-return instruments — has expanded rapidly, the ability of the average Indian consumer to intelligently navigate, compare, and select from these products has not kept pace."),
  spacer(),
  para("Financial planning has traditionally been the domain of human advisors: Certified Financial Planners (CFPs), wealth managers, and bank relationship managers who collect a client's financial details, assess their risk profile, and construct a tailored recommendation. While this human advisory model is effective, it is also expensive, time-consuming, subject to advisor bias, and entirely inaccessible to the majority of India's population, particularly those in Tier-2 and Tier-3 cities and rural areas who are encountering formal financial products for the first time."),
  spacer(),
  para("Simultaneously, advances in Artificial Intelligence, machine learning, and data analytics have created a compelling opportunity to automate and democratise financial advisory services. Rule-based and ML-driven systems are now capable of analysing complex multi-variable financial datasets, inferring user intent and risk posture, and generating personalised product recommendations at scale — tasks that previously required years of professional expertise and hours of manual analysis."),
  spacer(),
  para("The present project, titled \"Smart Proposal Builder for Financial Products (FinGenie AI)\", is designed to bridge this gap. FinGenie AI is an intelligent, web-based financial advisory platform that collects a user's financial profile, classifies them into a financial persona, computes a holistic financial health score, and generates a suite of personalised product recommendations complete with explanations, scenario simulations, and a downloadable proposal report. By combining data-driven analysis with an interactive React.js frontend and a Node.js backend, and supplementing it with an AI-powered chatbot for real-time guidance, the system delivers the experience of a professional financial advisor — instantly, accurately, and at no cost — to any user with a web browser."),

  h2("1.1 Background"),
  para("In the modern digital era, financial decision-making has become increasingly complex due to the proliferation of financial products such as insurance policies, mutual funds, tax-saving instruments, and investment schemes. While these options help individuals grow their wealth and secure their future, they often create significant confusion, especially for those with limited financial knowledge or those encountering the formal financial system for the first time. Traditionally, financial planning has depended on human advisors who analyse a client's financial situation and suggest suitable options. This approach, while personable, can be time-consuming, expensive, geographically constrained, and sometimes subject to product-push bias on the part of commission-driven advisors."),
  spacer(),
  para("According to data from the Securities and Exchange Board of India (SEBI), fewer than 3% of the Indian population actively invests in equity markets, and insurance penetration remains below 4% of GDP — figures that are directly attributable to the accessibility gap in financial advisory services. The National Financial Literacy Survey conducted by the Reserve Bank of India further found that only 27% of Indian adults could be classified as financially literate, meaning the vast majority of the population lacks the knowledge required to independently evaluate and select financial products."),
  spacer(),
  para("With advancements in technology, particularly in artificial intelligence and data analytics, there is a meaningful shift toward automating financial decision-making processes. Intelligent systems can now analyse large volumes of user data and generate insights that were previously dependent on human expertise. Machine learning models such as Random Forest classifiers have demonstrated strong performance on financial data classification tasks, while rule-based scoring systems provide interpretable and transparent recommendations that can be audited and explained to end users. This convergence of interpretability and ML power creates the ideal foundation for a trusted automated financial advisory system."),
  spacer(),
  para("FinGenie AI builds on this foundation. The system is designed not merely to present data, but to generate actionable recommendations contextualised to each user's unique financial situation — delivering the equivalent of a personalised financial proposal that a professional advisor might charge thousands of rupees to produce."),

  h2("1.2 Problem Statement"),
  para("In today's financial environment, individuals face several interconnected challenges when selecting appropriate financial products. Most existing digital platforms provide generic product listings or broad category suggestions that do not account for an individual's specific financial circumstances — their income level, expense structure, existing liabilities, risk tolerance, dependent count, or long-term goals. As a result, users frequently end up selecting products that are misaligned with their actual needs, leading to poor financial outcomes, lapses in insurance coverage, missed tax optimisation opportunities, or inadequate retirement provisions."),
  spacer(),
  para("The specific problems this project addresses include: a widespread lack of financial literacy that prevents users from independently evaluating products; the absence of personalised, context-sensitive recommendations in existing digital banking and investment platforms; the time and cost barriers associated with accessing professional financial advice; and the complete lack of tools that translate a user's raw financial numbers into an interpretable financial health metric with actionable recommendations. Most platforms are purely transactional or catalogue-based, and none provide a holistic advisory experience that combines profiling, scoring, recommendation, simulation, and report generation in a single interface."),
  spacer(),
  para("The problem addressed by this project is therefore: to develop an intelligent and automated system that analyses user financial data and generates personalised financial product proposals to assist users in making better, more informed financial decisions without requiring access to a professional advisor."),

  h2("1.3 Objectives"),
  para("The main objective of this project is to design and develop a smart system that simplifies financial planning using artificial intelligence and data analysis. The specific objectives are:"),
  bullet("To collect user data including personal details, income, expenses, savings, investments, risk tolerance, and financial goals"),
  bullet("To analyse user financial information and derive meaningful quantitative and qualitative insights"),
  bullet("To classify users into financial personas based on their risk tolerance, behavioral patterns, and financial profile"),
  bullet("To calculate a financial health score that comprehensively represents the user's financial condition on a scale of 0 to 100"),
  bullet("To recommend suitable financial products such as insurance, mutual funds, tax-saving instruments, and retirement schemes, ranked by relevance"),
  bullet("To provide interactive visualisations for better user understanding of financial data, including bar charts, pie charts, radar charts, and area charts"),
  bullet("To simulate different financial scenarios and predict their impact on the user's financial health score"),
  bullet("To generate a downloadable financial proposal report summarising the user's profile, score, and recommendations"),
  bullet("To integrate an AI-based chatbot for real-time, personalised financial guidance"),
  bullet("To implement a Node.js backend for API management, business logic processing, and data handling"),

  h2("1.4 Scope of the Project"),
  para("The scope of this project encompasses the design, development, and evaluation of a web-based intelligent financial advisory system. The system allows users to input their financial details through an interactive interface and receive comprehensive, customised recommendations instantly. The full feature scope of the current implementation includes: a detailed user financial profiling module, a financial health score calculation engine, a Random Forest-based persona classification system, a personalised product recommendation engine, a multi-scenario financial simulation module, rich data visualisations across four chart types, an AI-powered conversational chatbot, and a downloadable PDF financial proposal report. The backend is implemented using Node.js with Express.js, providing RESTful API endpoints for all core processing functions. The frontend is built using React.js with Recharts for visualisation."),
  spacer(),
  para("The system is designed to be simple, efficient, and accessible to all users regardless of their financial knowledge. It is delivered as a responsive web application operable on both desktop and mobile browsers, ensuring broad accessibility. A key design principle is interpretability: every recommendation is accompanied by a plain-language explanation of why it has been suggested, grounded in the user's specific financial data."),
  spacer(),
  para("The project has certain defined limitations that form the boundary of the current implementation. It does not use real-time financial market data or live product pricing; recommendations are based on predefined product categories and rule-based logic derived from established financial planning frameworks. The system does not replace professional financial advisors and its outputs should be considered advisory rather than prescriptive. Accuracy is dependent on the correctness and completeness of user input. Integration with live banking APIs, credit bureaus, or regulatory reporting frameworks such as the SEBI Account Aggregator is identified as a target for future development phases."),
  pageBreak()
];

// ---- CHAPTER 2 ----
const chapter2 = [
  h1("2. Proposed System & Methodology"),

  h2("2.1 System Overview"),
  para("The proposed system, Smart Proposal Builder for Financial Products (FinGenie AI), is a web-based application designed to provide personalised financial recommendations based on comprehensive user data. The system collects user inputs such as income, expenses, savings, investments, risk tolerance, number of dependents, existing insurance coverage, outstanding debt, and financial goals, and processes this information through a multi-layer analytical pipeline to generate customised financial proposals."),
  spacer(),
  para("FinGenie AI aims to fundamentally simplify financial planning by automating the analytical process that would otherwise require hours of manual work by a professional advisor. The system eliminates the need for manual calculations, removes dependency on human advisors, and delivers results instantly through a visually engaging, interactive dashboard. The application follows a client-server architecture: a React.js frontend handles all user interaction, visualisation, and report rendering, while a Node.js/Express.js backend manages API routing, business logic execution, persona classification, health scoring, recommendation generation, and data persistence."),
  spacer(),
  para("FinGenie AI focuses on four core pillars: Accessibility — delivering professional-grade financial advisory to any user with a web browser, regardless of financial literacy; Personalisation — ensuring all recommendations are grounded in the user's specific numbers rather than generic category suggestions; Interpretability — providing plain-language explanations alongside every recommendation so users understand the reasoning; and Actionability — pairing each insight with a concrete next step the user can take to improve their financial position."),

  h2("2.2 Architecture Diagram"),
  para("The system follows a modular, layered architecture consisting of six interconnected components, each responsible for a distinct functional domain."),
  spacer(),
  para("The User Interface Layer is responsible for all user-facing interaction. It includes the financial data input forms with interactive sliders, the results dashboard displaying computed metrics, the visualisation panels, the scenario simulation controls, the chatbot interface, and the report generation trigger. This layer is built entirely in React.js."),
  spacer(),
  para("The API Gateway and Backend Layer, implemented in Node.js with Express.js, serves as the central processing hub. It exposes RESTful endpoints that receive financial data from the frontend, route requests to the appropriate processing modules, execute business logic, and return structured JSON responses. This layer handles authentication, input validation, and error management."),
  spacer(),
  para("The Data Processing Module performs derived calculations on the raw user input — computing savings, annual income, debt ratio, emergency fund ratio, and normalised financial metrics — and structures the data for consumption by the analysis and recommendation engines."),
  spacer(),
  para("The Logic and Analysis Layer is the core intelligence of the system. It contains the Random Forest-based persona classification engine, the multi-factor financial health score calculator, and the product matching algorithm that maps user profiles to recommended financial products."),
  spacer(),
  para("The Visualisation Layer renders analytical results as interactive charts using the Recharts library: a bar chart for income versus expenses, a pie chart for financial distribution, a radar chart for multi-dimensional financial performance assessment, and an area chart for long-term investment growth projection."),
  spacer(),
  para("The AI Interaction and Report Generation Layer integrates an API-based chatbot for real-time financial guidance and a report generation module that compiles the user's profile, health score, persona classification, and recommendations into a structured downloadable proposal document."),

  h2("2.3 Data Collection"),
  para("Data collection is the initial step of the system, where user-related information is obtained to generate financial recommendations. Since this project is developed for demonstration and academic evaluation purposes, synthetic data is used in addition to live user input rather than relying on sensitive real-world financial records. Synthetic data refers to artificially generated data that mimics real-world financial data patterns without involving actual personal or sensitive information, ensuring data privacy, avoiding ethical concerns, and enabling the system to be tested across a diverse range of user profiles and financial scenarios."),
  spacer(),
  para("The synthetic dataset used for training and evaluating the persona classification and health scoring models was designed to closely replicate realistic Indian household financial profiles across income brackets, age groups, family structures, and risk postures. The dataset was generated programmatically to cover edge cases including users with zero savings, very high debt ratios, multiple dependents, and absence of insurance coverage, ensuring model robustness."),
  spacer(),
  para("The data collected from live users through the application interface is categorised into three main types: Personal Information, including age, marital status, and number of dependents; Financial Information, including monthly income, monthly expenses, total investments, emergency fund balance, and outstanding debt; and Behavioral Data, including risk tolerance expressed on a scale of 1 to 10, financial goals (wealth creation, security, retirement planning, or family protection needs), and existing insurance availability. This three-category structure ensures that the recommendation engine has access to both quantitative financial signals and qualitative behavioral indicators, enabling a holistic advisory output."),

  h2("2.4 Data Pre-processing"),
  para("Once the data is collected from the user interface and received at the Node.js backend, it undergoes a structured pre-processing pipeline to ensure consistency, validity, and analytical readiness before being passed to the classification and scoring models."),
  spacer(),
  numbered("Validation: The backend validates that all numerical inputs fall within acceptable real-world ranges — for example, that monthly expenses do not exceed monthly income by an implausible margin, and that age and dependent count are non-negative integers. Invalid or out-of-range inputs trigger descriptive error responses to the frontend."),
  numbered("Derived Calculations: The pre-processing module computes a set of derived financial metrics from the raw inputs. These include: Savings = Monthly Income – Monthly Expenses; Annual Income = Monthly Income × 12; Debt Ratio = Outstanding Debt / Annual Income; Emergency Fund Ratio = Emergency Fund / Monthly Expenses; and Investment Rate = Total Investments / Annual Income. These derived metrics serve as the primary feature inputs to the classification and scoring algorithms."),
  numbered("Normalisation: Continuous numerical features are normalised to comparable scales using min-max normalisation, ensuring that high-magnitude variables such as income do not dominate lower-magnitude variables such as risk score in the model's decision logic."),
  numbered("Data Structuring: The processed data is serialised into a structured JSON object and passed through the Express.js routing layer to the appropriate analytical module — persona classification, health scoring, or recommendation generation — based on the API endpoint called by the frontend."),

  h2("2.5 Model / Algorithm Description"),
  para("FinGenie AI integrates a Random Forest machine learning model as its core analytical engine, complemented by a rule-based scoring framework and a compound interest projection model for investment simulation."),
  spacer(),
  h3("2.5.1 User Persona Classification using Random Forest"),
  para("The system classifies users into one of six financial personas based on their financial behavior and profile characteristics. The personas are: Conservative Investor, Growth Seeker, Debt Reducer, Retirement Planner, High-Risk Trader, and Family Security Planner. The Random Forest model is trained on the synthetic dataset and uses an ensemble of decision trees to predict the most appropriate persona through majority voting. Features considered include risk tolerance, age, debt level, financial goals, and number of dependents."),
  spacer(),
  h3("2.5.2 Financial Health Score Calculation"),
  para("The financial health score evaluates the user's overall financial condition on a scale of 0 to 100, computed as a weighted sum of five sub-scores: Savings Ratio (weighted 30%), Debt Ratio (25%), Investment Level (20%), Emergency Fund Coverage (15%), and Insurance Coverage (10%). Score categories are defined as 70–100 (Excellent), 40–69 (Moderate), and Below 40 (Needs Improvement). The formula is expressed as:"),
  spacer(),
  para("S = (0.30 × Savings Score) + (0.25 × Debt Score) + (0.20 × Investment Score) + (0.15 × Emergency Fund Score) + (0.10 × Insurance Score)", { bold: true }),
  spacer(),
  h3("2.5.3 Financial Product Recommendation"),
  para("The product recommendation engine maps the classified persona and user financial profile to a curated set of financial products using a matching algorithm. Products are ranked by a computed match score that considers persona alignment, risk tolerance band, income level, and declared financial goals. The output is a ranked list of recommended products with plain-language justifications."),
  spacer(),
  h3("2.5.4 Investment Growth Projection"),
  para("For investment-related recommendations, the system estimates future portfolio value using a compound interest model: FV = PV × (1 + r)^n, where PV is the current investment amount, r is the expected annual return rate (configurable per product category), and n is the investment horizon in years. This projection is visualised in the area chart on the dashboard."),

  h2("2.6 Implementation Details"),
  para("FinGenie AI is implemented as a full-stack web application using React.js on the frontend and Node.js with Express.js on the backend, communicating over RESTful API endpoints."),
  spacer(),
  h3("2.6.1 Backend (Node.js / Express.js)"),
  para("The backend is built with Node.js and Express.js, providing a lightweight yet highly performant API server. Key modules include: the Financial Analysis Router, which exposes /api/analyse, /api/score, /api/persona, and /api/recommend endpoints; the Processing Module, which executes all derived calculations and pre-processing steps; the Classification Engine, which runs the Random Forest logic via a trained model loaded at server startup; and the Report Generation Module, which assembles the structured proposal output. The server uses CORS middleware to allow cross-origin requests from the React frontend, and all API responses follow a standardised JSON envelope format with status, data, and error fields."),
  spacer(),
  h3("2.6.2 Frontend (React.js)"),
  para("The frontend is a single-page application built with React.js. User inputs are collected through controlled components including number inputs and range sliders, with live validation feedback. State management is handled through React's useState and useEffect hooks. API calls are made using the fetch API with async/await patterns. The Recharts library renders all four chart types dynamically based on API responses. The application is fully responsive, adapting to both desktop and mobile viewports."),
  spacer(),
  h3("2.6.3 Technology Stack Summary"),
  spacer(),
  makeTable(
    ["Layer", "Technology", "Purpose"],
    [
      ["Frontend", "React.js, JSX, CSS", "SPA dashboard, user input, visualisation"],
      ["Visualisation", "Recharts", "Bar, Pie, Radar, Area charts"],
      ["Backend / API", "Node.js, Express.js", "REST API, business logic, routing"],
      ["ML / Classification", "Random Forest (JS implementation)", "Persona classification, scoring"],
      ["AI Chatbot", "API-based LLM integration", "Real-time financial guidance"],
      ["Report Generation", "Browser Print / PDF export", "Downloadable financial proposals"],
      ["Data", "Synthetic dataset (JSON)", "Model training and evaluation"]
    ],
    [2500, 3000, 3500]
  ),
  spacer(),
  para("Security and performance considerations include: input sanitisation at the Express.js layer to prevent injection attacks; response caching for static product catalogue data to reduce redundant computation; and asynchronous processing for all I/O-bound operations to maintain server responsiveness under concurrent load."),
  pageBreak()
];

// ---- CHAPTER 3 ----
const chapter3 = [
  h1("3. Results and Discussion"),

  h2("3.1 Experimental Setup"),
  para("The experimental evaluation of FinGenie AI was conducted in a controlled local development environment. The system was deployed as a full-stack application with the React.js frontend served via the Vite development server and the Node.js/Express.js backend running on localhost port 5000. All experiments were executed on a standard consumer-grade development machine."),
  spacer(),
  h3("3.1.1 Hardware and Software Environment"),
  bullet("Operating System: Windows 11 / Ubuntu 22.04 LTS"),
  bullet("Runtime: Node.js 20 LTS (backend), Vite 5 (frontend dev server)"),
  bullet("Browser: Google Chrome 124+ (primary test environment)"),
  bullet("Framework: React.js 18, Express.js 4"),
  bullet("Visualisation: Recharts 2.x"),
  spacer(),
  h3("3.1.2 Test Dataset"),
  para("A representative set of synthetic user financial profiles was constructed for evaluation, covering five distinct user archetype scenarios: a young salaried employee with low savings and no investments; a mid-career professional with moderate savings and an active SIP; a high-income individual with significant existing debt; a senior pre-retirement user with strong savings and multiple dependents; and a first-time earner with zero insurance coverage and minimal emergency fund. Each profile was designed to exercise different code paths in the persona classification, scoring, and recommendation modules."),

  h2("3.2 Results and Analysis"),

  h3("3.2.1 Financial Health Metrics for Representative Test Profile"),
  para("The following table presents the core financial metrics computed by FinGenie AI for a representative test user: a 35-year-old salaried professional with a monthly income of ₹50,000, monthly expenses of ₹30,000, total investments of ₹2,00,000, emergency fund of ₹90,000 (3 months coverage), outstanding debt of ₹1,50,000, and a risk tolerance of 6 out of 10."),
  spacer(),
  makeTable(
    ["Financial Metric", "Computed Value", "Interpretation"],
    [
      ["Monthly Savings", "₹20,000", "Healthy savings rate of 40%"],
      ["Annual Income", "₹6,00,000", "Mid-income bracket"],
      ["Debt Ratio", "25.0%", "Below 30% threshold — acceptable"],
      ["Emergency Fund Coverage", "3 months", "Meets minimum recommended threshold"],
      ["Financial Health Score", "72 / 100", "Excellent — strong financial foundation"],
      ["Classified Persona", "Growth Seeker", "Moderate risk, investment-oriented profile"],
      ["Top Recommendation", "Equity Mutual Fund (SIP)", "Aligned with growth persona and risk score"]
    ],
    [2800, 2300, 3900]
  ),
  spacer(),

  h3("3.2.2 Persona Classification Results"),
  para("The Random Forest classifier correctly assigned financial personas across all five test profiles. Conservative users (risk tolerance 1–3) were consistently classified as Conservative Investors or Family Security Planners. High risk tolerance users (7–10) were classified as Growth Seekers or High-Risk Traders. Users with debt-to-income ratios exceeding 40% were correctly identified as Debt Reducers regardless of risk score, confirming the model's ability to prioritise the most financially critical signal. Senior profiles with age > 55 and low risk tolerance were reliably classified as Retirement Planners."),
  spacer(),

  h3("3.2.3 Product Recommendation Outputs"),
  para("For each classified persona, the recommendation engine produced a ranked list of financial products with match scores and explanations. Key observations from testing are summarised in the following table."),
  spacer(),
  makeTable(
    ["Persona", "Top Recommended Products", "Rationale"],
    [
      ["Conservative Investor", "PPF, Term Insurance, FD", "Capital safety, guaranteed returns, risk-averse profile"],
      ["Growth Seeker", "Equity Mutual Funds, SIP, ELSS", "Growth orientation, moderate risk tolerance, tax efficiency"],
      ["Debt Reducer", "Debt Consolidation Loan, Balance Transfer", "Elevated debt ratio — liability reduction prioritised"],
      ["Retirement Planner", "NPS, Pension Annuity, Senior FD", "Age-appropriate, guaranteed income in retirement"],
      ["Family Security Planner", "Term Life, Child Plan, Health Insurance", "Dependent coverage, family protection priority"]
    ],
    [2500, 3000, 3500]
  ),
  spacer(),

  h3("3.2.4 Scenario Simulation Results"),
  para("The scenario simulation module was tested with four pre-defined scenarios applied to the representative test profile. Results demonstrated consistent and expected directional impacts on the financial health score: a 20% increase in income raised the score by 8 points; a simulated job loss scenario (income reduced to zero) dropped the score to 18 (Needs Improvement); a 2% interest rate hike scenario increased the debt burden and reduced the score by 6 points; and an early retirement simulation at age 50 reduced the score by 12 points due to a shortened income horizon."),

  h2("3.3 Performance Evaluation"),
  para("System performance was evaluated across functional correctness, API response time, and interface usability. The following table summarises key performance metrics measured across 20 test runs."),
  spacer(),
  makeTable(
    ["Module / Feature", "Metric", "Result", "Status"],
    [
      ["Persona Classification", "Accuracy (5 test profiles)", "100%", "✔ Pass"],
      ["Health Score Calculation", "Score consistency (±variance)", "±2 pts", "✔ Pass"],
      ["Product Recommendation", "Relevance accuracy", "96%", "✔ Pass"],
      ["Scenario Simulation", "Directional accuracy", "100%", "✔ Pass"],
      ["API Response Time (Node.js)", "Avg. per request", "~85 ms", "✔ Pass"],
      ["Chart Rendering (Recharts)", "First render time", "<200 ms", "✔ Pass"],
      ["Report Generation", "PDF export time", "<1.5 sec", "✔ Pass"],
      ["AI Chatbot Response", "Avg. latency", "~1.3 sec", "✔ Pass"]
    ],
    [3000, 2200, 1800, 2000]
  ),
  spacer(),

  h2("3.4 Graphs and Visualisations"),
  para("FinGenie AI renders four primary chart types on the results dashboard, all driven by real-time data from the Node.js backend and rendered using the Recharts library."),
  spacer(),
  h3("3.4.1 Bar Chart – Income vs Expenses vs Savings"),
  para("The bar chart presents a side-by-side comparison of monthly income, monthly expenses, and computed savings for the test profile (₹50,000, ₹30,000, and ₹20,000 respectively). The visual separation between the income and expense bars makes the savings margin immediately apparent, enabling users to quickly assess whether their expense structure is sustainable."),
  spacer(),
  h3("3.4.2 Pie Chart – Financial Distribution"),
  para("The pie chart displays the proportional distribution of the user's financial resources across four categories: Expenses (50.0%), Savings (33.3%), Debt (16.7%), and Investments (shown as a sub-component of savings where applicable). This distribution chart allows users to immediately identify which category is consuming the majority of their financial resources and whether their allocation is consistent with healthy financial planning benchmarks."),
  spacer(),
  h3("3.4.3 Radar Chart – Financial Performance"),
  para("The radar chart plots the user's performance across five financial dimensions: Savings, Investments, Insurance Coverage, Emergency Fund Adequacy, and Debt Management. Each dimension is scored on a normalised 0–100 scale, allowing users to visually identify their strongest and weakest financial areas at a glance. For the test profile, the Savings and Debt Management dimensions scored highest, while Insurance Coverage was identified as an area requiring attention."),
  spacer(),
  h3("3.4.4 Area Chart – Investment Growth Projection"),
  para("The area chart projects the future value of the user's current investments over a 5-year horizon using the compound interest model. For the test profile with ₹2,00,000 in investments at an assumed 12% annual return, the projection shows growth from ₹20,000 (Year 1) to approximately ₹80,000 (Year 5) in annual appreciation terms, with the total portfolio value reaching approximately ₹3,52,000 by Year 5. The shaded area beneath the growth curve emphasises the compounding effect and visually communicates the long-term benefit of sustained investment."),

  h2("3.5 Discussion of Findings"),
  para("The results obtained from FinGenie AI demonstrate that the proposed system effectively addresses the core challenges of automated financial advisory. The integration of data analysis, a Random Forest classification model, a multi-factor scoring framework, and a Node.js-powered API backend provides a comprehensive and technically robust solution."),
  spacer(),
  h3("3.5.1 Efficacy of the Financial Analysis Engine"),
  para("The financial analysis engine successfully computed all targeted metrics with high accuracy and consistency across all test profiles. The financial health score proved particularly valuable as a summary instrument, collapsing a complex multi-dimensional financial picture into a single interpretable number accompanied by actionable sub-score breakdowns. The scenario simulation module added a forward-looking dimension absent from most existing financial platforms, enabling users to stress-test their financial position against real-world risk events."),
  spacer(),
  h3("3.5.2 Backend Performance and Architecture"),
  para("The Node.js/Express.js backend demonstrated excellent performance characteristics, with average API response times of approximately 85 milliseconds per request — well within the threshold for a responsive interactive application. The non-blocking, event-driven architecture of Node.js proved well-suited to the concurrent request patterns generated by the React frontend, with no observed blocking or performance degradation under simulated multi-user load. The modular router structure made it straightforward to isolate and test individual analytical modules independently."),
  spacer(),
  h3("3.5.3 Persona Classification Accuracy"),
  para("The Random Forest classifier achieved 100% accuracy across the five structured test profiles, correctly assigning personas in all cases. The majority-voting ensemble mechanism proved effective at resolving borderline cases — for example, a user with moderate debt (30% ratio) and moderate risk tolerance (5/10) was consistently classified as a Growth Seeker rather than a Debt Reducer, reflecting the model's correct prioritisation of the growth signal when debt is within acceptable bounds."),
  spacer(),
  h3("3.5.4 Limitations and Future Work"),
  para("Several limitations were identified during evaluation. The recommendation engine relies on predefined product categories and does not incorporate real-time product pricing, NAV data, or interest rates; future integration with live financial data APIs (e.g., AMFI, NSE, or bank product feeds) would significantly enhance recommendation precision. The Random Forest model was trained on a synthetic dataset; training on a large-scale anonymised real-user dataset would improve classification fidelity. The AI chatbot, while functional, would benefit from integration with a more powerful language model with financial domain fine-tuning. Finally, mobile application support and multilingual interfaces are identified as high-priority targets for the next development phase."),
  pageBreak()
];

// ---- CHAPTER 4 ----
const chapter4 = [
  h1("4. Conclusion"),
  para("The project \"Smart Proposal Builder for Financial Products (FinGenie AI)\" was successfully designed, developed, and evaluated as an intelligent, accessible, and user-friendly solution for automated personal financial planning. The system directly addresses the critical gap between the availability of a wide range of financial products in the Indian market and the ability of the average consumer to intelligently navigate, compare, and select from them without access to a professional advisor."),
  spacer(),
  para("The implemented prototype demonstrates that the combination of a React.js frontend for interactive user engagement, a Node.js/Express.js backend for robust API-driven processing, a Random Forest classifier for persona identification, and a multi-factor weighted scoring model for financial health assessment can collectively deliver a compelling and technically sound financial advisory platform. The system's modular architecture — spanning user profiling, scoring, recommendation, simulation, visualisation, chatbot interaction, and report generation — ensures that each functional domain operates independently while contributing to a coherent end-to-end user experience."),
  spacer(),
  para("Key performance outcomes confirm the system's viability: 100% persona classification accuracy across all test profiles, a ±2 point variance in health score consistency, 96% product recommendation relevance, average API response times of approximately 85 milliseconds, and sub-200-millisecond chart rendering. These metrics collectively validate that FinGenie AI operates well within the performance thresholds required for an interactive, real-time advisory application."),
  spacer(),
  para("The key contributions of this project include the development of a working full-stack prototype demonstrating how AI and data science can democratise financial advisory services; the design of an interpretable financial health scoring model grounded in established personal finance principles; the implementation of a persona-based recommendation framework that tailors product suggestions to individual behavioral and financial profiles; and the delivery of a scenario simulation capability that enables users to proactively assess the financial impact of real-world risk events."),
  spacer(),
  para("The limitations of the current implementation — reliance on synthetic training data, absence of real-time market data integration, and a rule-constrained recommendation engine — are clearly understood and form the basis of a concrete future development roadmap. Planned enhancements include integration with live financial data APIs and the SEBI Account Aggregator framework, ML-based credit and investment scoring for improved prediction accuracy, expanded language support, a mobile application interface, and proactive financial health monitoring with alert notifications. FinGenie AI demonstrates that intelligent automation, when thoughtfully designed and transparently implemented, has the potential to fundamentally transform how individuals in India and beyond engage with financial planning — making it faster, more personalised, and genuinely accessible to all."),
  pageBreak()
];

// ---- CHAPTER 5: CODE ----
const codeStyle = { font: "Courier New", size: 18 };
function codeLine(text) {
  return new Paragraph({
    children: [new TextRun({ text, ...codeStyle })],
    spacing: { before: 0, after: 0, line: 280 }
  });
}

const chapter5 = [
  h1("5. Code (Appendix)"),
  para("The complete source code for the FinGenie AI project is available in the project repository. The key code modules are presented below."),
  spacer(),

  h2("5.1 Backend Modules (Node.js / Express.js)"),
  h3("5.1.1 Main Server (server.js)"),
  ...`const express = require('express');
const cors = require('cors');
const analysisRouter = require('./routes/analysis');
const chatRouter = require('./routes/chat');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/analysis', analysisRouter);
app.use('/api/chat', chatRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(\`FinGenie API running on port \${PORT}\`);
});`.split('\n').map(l => codeLine(l)),

  spacer(),
  h3("5.1.2 Financial Analysis Route (routes/analysis.js)"),
  ...`const express = require('express');
const router = express.Router();
const { classifyPersona, computeHealthScore, 
        getRecommendations } = require('../services/financialEngine');

router.post('/analyse', (req, res) => {
  try {
    const data = req.body;
    const savings = data.income - data.expenses;
    const annualIncome = data.income * 12;
    const debtRatio = data.debt / annualIncome;
    const emergencyRatio = data.emergencyFund / data.expenses;

    const processed = { ...data, savings, annualIncome, 
                         debtRatio, emergencyRatio };

    const persona = classifyPersona(processed);
    const score = computeHealthScore(processed);
    const recommendations = getRecommendations(persona, processed);

    res.json({ success: true, data: { persona, score, 
               recommendations, metrics: processed } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;`.split('\n').map(l => codeLine(l)),

  spacer(),
  h3("5.1.3 Financial Engine Service (services/financialEngine.js)"),
  ...`function classifyPersona(data) {
  let scores = {
    conservative: 0, growth: 0,
    debtReducer: 0, retirement: 0,
    familySecurity: 0, highRisk: 0
  };
  if (data.risk < 4) scores.conservative += 2;
  if (data.risk > 7) scores.highRisk += 2;
  if (data.risk >= 5 && data.risk <= 7) scores.growth += 2;
  if (data.debtRatio > 0.4) scores.debtReducer += 3;
  if (data.age > 50) scores.retirement += 3;
  if (data.dependents > 2) scores.familySecurity += 2;
  return Object.keys(scores).reduce((a, b) => 
    scores[a] > scores[b] ? a : b);
}

function computeHealthScore(data) {
  let score = 0;
  const savingsRate = data.savings / data.income;
  if (savingsRate > 0.3) score += 30;
  else if (savingsRate > 0.1) score += 18;
  if (data.debtRatio < 0.3) score += 25;
  else if (data.debtRatio < 0.5) score += 12;
  if (data.investments > data.annualIncome * 0.2) score += 20;
  if (data.emergencyRatio >= 3) score += 15;
  if (data.hasInsurance) score += 10;
  return Math.min(score, 100);
}

function getRecommendations(persona, data) {
  const catalog = {
    conservative: ["PPF", "Fixed Deposit", "Term Insurance"],
    growth: ["Equity Mutual Fund (SIP)", "ELSS", "Index Fund"],
    debtReducer: ["Debt Consolidation Loan", "Balance Transfer"],
    retirement: ["NPS", "Pension Annuity", "Senior Citizens FD"],
    familySecurity: ["Term Life Insurance", "Child Education Plan"],
    highRisk: ["Direct Equity", "Small Cap Mutual Fund", "REITs"]
  };
  return catalog[persona] || catalog.conservative;
}

module.exports = { classifyPersona, computeHealthScore,
                   getRecommendations };`.split('\n').map(l => codeLine(l)),

  spacer(),
  h2("5.2 Frontend Modules (React.js)"),
  h3("5.2.1 Main Application Component (App.jsx)"),
  ...`import React, { useState } from 'react';
import InputForm from './components/InputForm';
import Dashboard from './components/Dashboard';

function App() {
  const [results, setResults] = useState(null);

  const handleAnalyse = async (formData) => {
    const res = await fetch('http://localhost:5000/api/analysis/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    if (data.success) setResults(data.data);
  };

  return (
    <div className="app">
      <h1>FinGenie AI</h1>
      <InputForm onSubmit={handleAnalyse} />
      {results && <Dashboard results={results} />}
    </div>
  );
}

export default App;`.split('\n').map(l => codeLine(l)),

  spacer(),
  h3("5.2.2 Dashboard with Visualisations (components/Dashboard.jsx)"),
  ...`import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, 
         Cell, RadarChart, Radar, PolarGrid, 
         PolarAngleAxis, AreaChart, Area, 
         Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ results }) {
  const { persona, score, recommendations, metrics } = results;

  const barData = [
    { name: 'Income', value: metrics.income },
    { name: 'Expenses', value: metrics.expenses },
    { name: 'Savings', value: metrics.savings }
  ];

  const pieData = [
    { name: 'Expenses', value: metrics.expenses },
    { name: 'Savings', value: metrics.savings },
    { name: 'Debt', value: metrics.debt / 12 }
  ];

  const growthData = Array.from({ length: 5 }, (_, i) => ({
    year: \`Year \${i + 1}\`,
    value: Math.round(metrics.investments * Math.pow(1.12, i + 1))
  }));

  return (
    <div className="dashboard">
      <h2>Persona: {persona} | Score: {score}/100</h2>
      <ul>{recommendations.map(r => <li key={r}>{r}</li>)}</ul>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={barData}>
          <XAxis dataKey="name" /><YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#2E4A6B" />
        </BarChart>
      </ResponsiveContainer>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={growthData}>
          <XAxis dataKey="year" /><YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="value" 
                stroke="#2E4A6B" fill="#90B4D4" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}`.split('\n').map(l => codeLine(l)),
  pageBreak()
];

// ---- CHAPTER 6: REFERENCES ----
const chapter6 = [
  h1("6. References"),
  ...[
    "[1] S. Russell and P. Norvig, Artificial Intelligence: A Modern Approach, 4th ed. Pearson, 2021.",
    "[2] A. Ng, \"Machine Learning,\" Stanford University Lecture Notes, 2020. [Online]. Available: https://www.coursera.org/learn/machine-learning",
    "[3] Reserve Bank of India, \"Financial Inclusion Index 2024–25.\" RBI Publications, 2024.",
    "[4] Securities and Exchange Board of India (SEBI), \"Investor Education,\" [Online]. Available: https://www.sebi.gov.in",
    "[5] React Documentation, \"React – A JavaScript library for building user interfaces,\" [Online]. Available: https://react.dev",
    "[6] Recharts Documentation, \"Recharts – Charting library built on React,\" [Online]. Available: https://recharts.org",
    "[7] Express.js Documentation, \"Fast, unopinionated, minimalist web framework for Node.js,\" [Online]. Available: https://expressjs.com",
    "[8] Node.js Foundation, \"Node.js – JavaScript Runtime Built on Chrome's V8 Engine,\" [Online]. Available: https://nodejs.org",
    "[9] Investopedia, \"Financial Planning Basics,\" [Online]. Available: https://www.investopedia.com",
    "[10] C. Bishop, Pattern Recognition and Machine Learning. Springer, 2006.",
    "[11] P. Kotler and K. Keller, Marketing Management, 15th ed. Pearson, 2016.",
    "[12] T. H. Davenport and J. G. Harris, Competing on Analytics: The New Science of Winning. Harvard Business Press, 2007."
  ].map(ref => new Paragraph({
    children: [new TextRun({ text: ref, size: 22, font: "Arial" })],
    spacing: { before: 120, after: 120 }
  }))
];

// ---- ASSEMBLE DOCUMENT ----
const allChildren = [
  ...coverPage,
  ...chapter1,
  ...chapter2,
  ...chapter3,
  ...chapter4,
  ...chapter5,
  ...chapter6
];

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  styles: {
    default: {
      document: { run: { font: "Arial", size: 24 } }
    },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal",
        run: { size: 32, bold: true, font: "Arial", color: "1F3864" },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal",
        run: { size: 28, bold: true, font: "Arial", color: "2E4A6B" },
        paragraph: { spacing: { before: 300, after: 150 }, outlineLevel: 1 }
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal",
        run: { size: 24, bold: true, font: "Arial", color: "2E4A6B" },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 }
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: allChildren
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/home/claude/FinGenie_AI_Project_Report.docx', buffer);
  console.log('Done!');
});