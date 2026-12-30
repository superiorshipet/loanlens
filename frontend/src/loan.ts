// 1. Core client-side types shared across forms, tables, and API requests
export type Lang = 'en' | 'ar'
export type Data = Record<string, any>
export type Field = { key: string; label: [string, string]; initial?: string | number | boolean; type?: string; unit?: string; required?: boolean; min?: number; max?: number; step?: number; options?: string[]; minLength?: number }

// 2. Loan input fields matching LoanInputDto validation rules in LoanLens.Application
export const loanFields: Field[] = [
  {key:'principal', label:['Loan amount', 'مبلغ القرض'], unit:'EGP', initial:250000, min:.01, required:true},
  {key:'tenorMonths', label:['Loan tenure', 'مدة القرض'], unit:'mo', initial:48, min:1, max:360, step:1, required:true},
  {key:'annualInterestRatePercentage', label:['Annual interest rate', 'الفائدة السنوية'], unit:'%', initial:18.5, min:0, max:150, required:true},
  {key:'calculationMethod', label:['Interest method', 'طريقة حساب الفائدة'], options:['Reducing','Flat'], initial:'Reducing'},
  {key:'rateType', label:['Rate type', 'نوع سعر الفائدة'], options:['Fixed','Variable'], initial:'Fixed'},
  {key:'adminFeePercentage', label:['Administrative fee', 'المصاريف الإدارية'], unit:'%', initial:0, min:0, max:25},
  {key:'earlyRepaymentFeePercentage', label:['Early repayment fee', 'رسوم السداد المبكر'], unit:'%', initial:3, min:0, max:15},
  {key:'latePaymentPenaltyPercentage', label:['Late payment penalty', 'غرامة التأخير'], unit:'%', initial:2, min:0, max:25},
]
// 3. Borrower financial profile fields matching UserProfileDto and extended RegisterRequestDto
export const profileFields: Field[] = [
  {key:'monthlyIncome', label:['Monthly income', 'الدخل الشهري'], unit:'EGP', initial:34000, min:0, required:true},
  {key:'secondaryIncome', label:['Secondary income', 'الدخل الإضافي'], unit:'EGP', initial:0, min:0},
  {key:'stability', label:['Income stability', 'استقرار الدخل'], options:['StableEmployed','Freelance','BusinessOwner'], initial:'StableEmployed', required:true},
  {key:'fixedMonthlyExpenses', label:['Fixed monthly expenses', 'النفقات الشهرية الثابتة'], unit:'EGP', initial:12000, min:0, required:true},
  {key:'currentMonthlyInstallments', label:['Current monthly installments', 'الأقساط الشهرية الحالية'], unit:'EGP', initial:2200, min:0, required:true},
  {key:'savings', label:['Savings', 'المدخرات'], unit:'EGP', initial:90000, min:0, required:true},
  {key:'dependentsCount', label:['Number of dependents', 'عدد المعالين'], initial:1, min:0, step:1, required:true},
  {key:'age', label:['Age', 'السن'], initial:32, min:18, max:85, step:1, required:true},
  {key:'hasHealthInsurance', label:['Has health insurance', 'لديه تأمين صحي'], type:'checkbox', initial:false},
]
// 4. Optional tunable Monte Carlo simulation parameters
export const optionFields: Field[] = [
  {key:'iterations',label:['Simulation iterations','عدد دورات المحاكاة'],min:1,max:50000,step:1},
  {key:'customIncomeVolatilityPercentage',label:['Income volatility','تقلب الدخل'],unit:'%',min:0,max:100},
  {key:'customEmergencyAnnualProbability',label:['Annual emergency probability','الاحتمال السنوي للطوارئ'],unit:'%',min:0,max:100},
  {key:'customEmergencyCost',label:['Emergency cost','تكلفة الطوارئ'],unit:'EGP',min:0},
]
// 5. Bilingual labels for backend enums (serialized naturally as strings via FlexibleEnumConverter)
export const enumLabels: Record<string, [string,string]> = {
  '':['—','—'], StableEmployed:['Salaried employment','موظف بدخل ثابت'], Freelance:['Freelance','عمل حر'], BusinessOwner:['Business owner','صاحب عمل'],
  Reducing:['Reducing balance','فائدة متناقصة'], Flat:['Flat interest','فائدة ثابتة على الأصل'], Fixed:['Fixed','ثابتة'], Variable:['Variable','متغيرة'],
  Safe:['Safe','آمن'], Moderate:['Moderate','متوسط'], High:['High','مرتفع'], Critical:['Critical','حرج'],
  TakeLoan:['Take loan','اقبل القرض'], AdjustTerms:['Adjust terms','عدّل الشروط'], TakeAlternative:['Take an alternative','اختر بديلاً'], AvoidLoan:['Avoid loan','تجنّب القرض'],
  HighlyRecommended:['Highly recommended','موصى به بشدة'], Recommended:['Recommended','موصى به'], NotRecommended:['Not recommended','غير موصى به'],
  User:['User','مستخدم'], Admin:['Admin','مشرف'], true:['Active / Yes','نشط / نعم'], false:['Inactive / No','غير نشط / لا'],
  Personal:['Personal','شخصي'], Auto:['Auto','سيارات'], Mortgage:['Mortgage','عقاري'],
}
// 6. Arabic field labels mapping backend JSON property names 1-to-1
const arabic: Record<string,string> = {
  affordability:'القدرة على السداد', recommendation:'التوصية', riskEvaluation:'تقييم المخاطر', amortizationSchedule:'جدول السداد', stressTest:'اختبارات الضغط', monteCarlo:'محاكاة مونت كارلو', aiNarrative:'نصيحة المستشار الذكي',
  verdict:'القرار', verdictHeadline:'خلاصة القرار', detailedReasoning:'التعليل المفصل', keyActionableAdvice:'الخطوات العملية', strategies:'استراتيجيات السداد', topAlternatives:'أفضل البدائل', product:'المنتج',
  strategyName:'الاستراتيجية', description:'الوصف', monthlyPayment:'الدفعة الشهرية', totalInterestPaid:'إجمالي الفائدة المدفوعة', interestSavedComparedToStandard:'توفير الفوائد مقارنة بالخطة الأساسية', totalMonthsToPayoff:'مدة السداد بالأشهر', earlySettlementFeePaid:'رسوم التسوية المبكرة', netFinancialBenefit:'صافي المنفعة المالية', effectiveAprPercentage:'الفائدة السنوية الفعلية', costDifferenceComparedToCurrent:'فرق التكلفة مقارنة بالقرض الحالي', isCheaperThanCurrent:'أقل تكلفة من القرض الحالي',
  totalRiskScore:'درجة المخاطر', category:'الفئة', riskLabel:'مستوى المخاطر', comprehensiveSummary:'ملخص المخاطر', breakdown:'تفصيل المخاطر', factorName:'العامل', score:'الدرجة', maxWeight:'الوزن الأقصى', details:'التفاصيل',
  monthlyInstallment:'القسط الشهري', totalPrincipal:'أصل القرض', totalInterest:'إجمالي الفائدة', totalPayment:'إجمالي المدفوعات', totalCost:'التكلفة الإجمالية', effectiveAnnualRatePercentage:'الفائدة السنوية الفعلية',
  items:'جدول الأقساط', month:'الشهر', beginningBalance:'رصيد أول الشهر', installmentAmount:'قيمة القسط', principalPortion:'حصة الأصل', interestPortion:'حصة الفائدة', endingBalance:'رصيد آخر الشهر',
  proposedInstallment:'القسط المقترح', existingInstallments:'الأقساط الحالية', totalDebtObligations:'إجمالي التزامات الدين', netMonthlyIncome:'صافي الدخل الشهري', dtiPercentage:'نسبة الدين إلى الدخل', disposableIncomeAfterInstallment:'الدخل المتاح بعد القسط', emergencyRunwayMonths:'الاحتياطي بالأشهر', affordabilityRisk:'مخاطر القدرة على السداد', summaryMessage:'الملخص', riskFactors:'عوامل المخاطر',
  totalScenariosTested:'عدد السيناريوهات', scenariosSurvived:'السيناريوهات المتجاوزة', isResilient:'القدرة على الصمود', overallAssessment:'التقييم العام', scenarios:'السيناريوهات', scenarioName:'السيناريو', isSurviving:'تجاوز الأزمة', monthOfDefault:'شهر التعثر', endingSavings:'المدخرات النهائية', maxMonthlyDeficit:'أقصى عجز شهري', impactDescription:'وصف الأثر',
  totalIterations:'عدد الدورات', defaultCount:'حالات التعثر', defaultProbabilityPercentage:'احتمال التعثر', peakRiskMonth:'شهر ذروة المخاطر', averageDefaultMonth:'متوسط شهر التعثر', medianEndingSavings:'وسيط المدخرات النهائية', worstCase5thPercentileSavings:'المدخرات عند المئين الخامس', bestCase95thPercentileSavings:'المدخرات عند المئين 95', defaultsByMonthDistribution:'توزيع التعثر حسب الشهر', elapsedMilliseconds:'الزمن بالمللي ثانية',
  legalMaxPrincipal:'الحد القانوني للقرض', legalMaxMonthlyInstallment:'أقصى قسط قانوني', legalMaxDtiPercentage:'نسبة الدين عند الحد القانوني', remainingDisposableIncomeAtMax:'الدخل المتاح عند الحد الأقصى', safeRecommendedPrincipal:'الحد الآمن المقترح', safeMonthlyInstallment:'القسط الآمن', safeDtiPercentage:'نسبة الدين عند الحد الآمن', remainingDisposableIncomeAtSafe:'الدخل المتاح عند الحد الآمن', currentDtiPercentage:'نسبة الدين الحالية', tenorMonthsUsed:'المدة المستخدمة بالأشهر', annualInterestRatePercentage:'الفائدة السنوية', adviceExplanation:'شرح التوصية',
  baseAnnualRatePercentage:'الفائدة السنوية الأساسية', baseMonthlyInstallment:'القسط الشهري الأساسي', baseTotalInterest:'إجمالي الفائدة الأساسي', keyTakeawayAdvice:'الخلاصة', shiftLabel:'سيناريو التغيّر', shiftPercentagePoints:'التغيّر بالنقاط المئوية', resultingAnnualRatePercentage:'الفائدة السنوية الناتجة', monthlyInstallmentDelta:'فرق القسط الشهري', totalInterestDelta:'فرق إجمالي الفائدة', totalRepaymentAmount:'إجمالي السداد', impactSeverity:'شدة الأثر',
  totalCurrentDebtPrincipal:'أصل الدين الحالي', totalEarlySettlementPenalty:'إجمالي غرامات التسوية', requiredNewLoanPrincipal:'المبلغ المطلوب للقرض الجديد', currentTotalMonthlyInstallments:'الأقساط الشهرية الحالية', newConsolidatedMonthlyInstallment:'القسط الموحّد الجديد', monthlyCashFlowFreedUp:'السيولة الشهرية المتاحة', newDtiPercentage:'نسبة الدين الجديدة', isDtiCbeCompliant:'متوافق مع سقف البنك المركزي', totalRemainingInterestOldLoans:'الفائدة المتبقية على القروض القديمة', totalInterestNewConsolidatedLoan:'فائدة القرض الموحّد', netFinancialLifetimeSavings:'صافي الوفر طوال المدة',
  winnerScenarioName:'السيناريو الأفضل', verdictComparisonSummary:'ملخص المقارنة', detailedAdvisorRationale:'التعليل التفصيلي', monthlyInstallmentDiff:'فرق القسط الشهري', totalInterestDiff:'فرق إجمالي الفائدة', effectiveAprDiff:'فرق الفائدة السنوية الفعلية', dtiDiff:'فرق نسبة الدين للدخل', defaultProbabilityDiff:'فرق احتمال التعثر', riskScoreDiff:'فرق درجة المخاطر', keyDifferences:'الفروق الرئيسية', metricName:'المؤشر', scenarioAValue:'قيمة السيناريو أ', scenarioBValue:'قيمة السيناريو ب', numericalDifference:'الفرق العددي', advantageDescription:'وصف الميزة', preferredScenario:'السيناريو المفضّل', reportA:'تقرير السيناريو أ', reportB:'تقرير السيناريو ب',
  directQuestionAnswer:'إجابة مباشرة على سؤالك', executiveSummary:'الملخص التنفيذي', keyStrengths:'نقاط القوة', vulnerabilitiesAndWarnings:'نقاط الضعف والتحذيرات', actionPlanSteps:'خطوات خطة العمل', egyptianMarketInsight:'قراءة في السوق المصري', disclaimer:'إخلاء المسؤولية', modelUsed:'النموذج المستخدم', generatedAtUtc:'وقت الإنشاء',
  cbeLendingRate:'سعر الإقراض لدى البنك المركزي', cbeDepositRate:'سعر الإيداع لدى البنك المركزي', cbeMainOperationRate:'سعر العملية الرئيسية', averagePersonalLoanRate:'متوسط فائدة القروض الشخصية', averageAutoLoanRate:'متوسط فائدة قروض السيارات', averageMortgageRate:'متوسط فائدة التمويل العقاري', marketStatus:'حالة السوق', marketStatusAr:'حالة السوق', asOfDate:'تاريخ البيانات', bankName:'البنك', ratePercentage:'سعر الفائدة', minRatePercentage:'أدنى فائدة', maxRatePercentage:'أعلى فائدة', maxTenorYears:'أقصى مدة بالسنوات', notes:'ملاحظات', lastUpdated:'آخر تحديث', source:'المصدر',
  id:'المعرّف', providerName:'المقدّم', productName:'المنتج', minPrincipal:'أدنى مبلغ', maxPrincipal:'أقصى مبلغ', minTenorMonths:'أقصر مدة بالأشهر', maxTenorMonths:'أطول مدة بالأشهر', earlySettlementFeePercentage:'رسوم التسوية المبكرة', latePenaltyPercentage:'غرامة التأخير', minMonthlyIncomeRequired:'الحد الأدنى للدخل', maxAgeAllowed:'أقصى سن', featuresSummary:'المزايا',
  userId:'معرّف المستخدم', email:'البريد الإلكتروني', fullName:'الاسم الكامل', role:'الدور', createdAt:'تاريخ الإنشاء', expiresAt:'صالح حتى', totalSavedScenarios:'إجمالي السيناريوهات المحفوظة', savedScenariosCount:'عدد السيناريوهات المحفوظة', customerName:'اسم المقترض', riskScore:'درجة المخاطر', riskCategory:'فئة المخاطر', isActive:'نشط', profile:'الملف المالي', loan:'القرض', success:'نجاح', message:'الرسالة',
  userStats:'إحصاءات المستخدمين', totalUsers:'إجمالي المستخدمين', activeUsers:'المستخدمون النشطون', inactiveUsers:'المستخدمون غير النشطين', adminUsers:'المشرفون', standardUsers:'المستخدمون العاديون', newUsersLast7Days:'مستخدمون جدد خلال 7 أيام', newUsersLast30Days:'مستخدمون جدد خلال 30 يوماً', scenarioStats:'إحصاءات السيناريوهات', totalScenarios:'إجمالي السيناريوهات', scenariosLast7Days:'سيناريوهات آخر 7 أيام', scenariosLast30Days:'سيناريوهات آخر 30 يوماً', totalPrincipalSimulated:'إجمالي المبالغ المحللة', averageLoanAmount:'متوسط مبلغ القرض', averageTenorMonths:'متوسط المدة بالأشهر', averageDtiPercentage:'متوسط نسبة الدين للدخل', averageRiskScore:'متوسط درجة المخاطر', verdictBreakdown:'توزيع القرارات', riskCategoryBreakdown:'توزيع فئات المخاطر', marketStats:'إحصاءات السوق', cacheStatus:'حالة الذاكرة المؤقتة', ratesLastRefreshed:'آخر تحديث للأسعار', recentUsers:'آخر المستخدمين', recentScenarios:'آخر السيناريوهات',
  ratesUpdatedCount:'عدد الأسعار المحدّثة', scrapedAtUtc:'وقت الاستخلاص', extractedRates:'الأسعار المستخرجة', sourcesChecked:'المصادر المفحوصة', scraperEngine:'محرك الاستخلاص',
}
export const labels: Record<string,[string,string]> = {
  ...Object.fromEntries(Object.entries(arabic).map(([key, value]) => [key, [key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, s => s.toUpperCase()), value]])),
  ...Object.fromEntries([...loanFields,...profileFields,...optionFields].map(f => [f.key, f.label])),
  dtiPercentage: ['Debt-to-income ratio', arabic.dtiPercentage],
  effectiveAprPercentage: ['Effective APR', arabic.effectiveAprPercentage],
  cbeMainOperationRate: ['CBE main operation rate', arabic.cbeMainOperationRate],
}

// 7. Structured API error holding HTTP status and RFC 7807 field validation errors
export class ApiError extends Error {
  constructor(public status: number, message: string, public errors: Record<string, string[]> = {}) { super(message) }
}
// 8. Unified fetch client linked to LoanLens.Api (handles ?lang=, JWT Bearer, timeouts, and Blob exports)
export async function request(base: string, lang: Lang, token: string | undefined, path: string, body?: Data, method?: string, file = false) {
  const configured = (import.meta as ImportMeta & {env?: Record<string,string>}).env?.VITE_LOANLENS_API_URL
  const url = new URL(`${(base || configured || '').replace(/\/+$/, '')}${path}`, location.origin)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname)) && url.origin !== location.origin) throw new ApiError(0, 'An HTTPS API address is required.')
  url.searchParams.set('lang', lang)
  const headers: Record<string,string> = {'Accept-Language': lang, Accept: file ? 'application/pdf, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/json'}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const signal = AbortSignal.timeout(45000)
  let response: Response
  try { response = await fetch(url, {method: method ?? (body === undefined ? 'GET' : 'POST'), headers, body: body === undefined ? undefined : JSON.stringify(body), signal}) }
  catch { throw new ApiError(signal.aborted ? 408 : 0, lang === 'ar' ? 'انتهت مهلة الاتصال بالخادم.' : 'The request timed out. Try again.') }
  const type = response.headers.get('content-type') || ''
  if (response.status === 204) return null
  if (!response.ok) {
    const data = type.includes('json') ? await response.json().catch(() => ({})) : {}
    if (!base && !configured && response.status === 404 && !type.includes('json')) throw new ApiError(0, 'API unavailable')
    throw new ApiError(response.status, data.detail || data.message || data.title || (lang === 'ar' ? `فشل الطلب (${response.status}).` : `Request failed (${response.status}).`), data.errors)
  }
  if (type.includes('text/html')) throw new ApiError(0, 'API unavailable')
  if (file && !type.includes('json')) return response.blob()
  if (!file && type.includes('json')) return response.json()
  throw new ApiError(0, 'Unexpected response from the API.')
}

// 9. Cast form string values to numbers/booleans before posting JSON to ASP.NET Core
const numericKeys = new Set([...loanFields, ...profileFields, ...optionFields].filter(f => !f.options && !f.type).map(f => f.key).concat(['targetInterestRatePercentage','targetTenorMonths','remainingPrincipal','monthlyInstallment','remainingMonths','earlySettlementFeePercentage']))
export function numeric(input: Data): Data {
  return Object.fromEntries(Object.entries(input).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, numericKeys.has(k) ? Number(v) : ['isActive','hasHealthInsurance'].includes(k) ? v === true || v === 'true' : v]))
}
// 10. Instant client-side preview estimator (Reducing PMT, Flat-to-APR binary search, DTI, Risk Score 0-100)
export function estimate(loan: Data, profile: Data) {
  const p = Number(loan.principal) || 0
  const n = Math.max(1, Math.min(360, Math.trunc(Number(loan.tenorMonths)) || 1))
  const annual = Number(loan.annualInterestRatePercentage) || 0
  const r = annual / 1200
  const flat = loan.calculationMethod === 'Flat'
  const installment = flat ? p / n + p * r : r ? p * r / -Math.expm1(-n * Math.log1p(r)) : p / n
  let balance = p
  const items = Array.from({length:n}, (_, i) => {
    const beginningBalance = balance
    const interestPortion = flat ? p * r : balance * r
    const principalPortion = i === n - 1 ? balance : installment - interestPortion
    balance = Math.max(0, balance - principalPortion)
    return {month:i+1, beginningBalance, installmentAmount:principalPortion+interestPortion, principalPortion, interestPortion, endingBalance:balance}
  })
  const fee = p * (Number(loan.adminFeePercentage) || 0) / 100
  const proceeds = p - fee
  let low = 0, high = 2
  if (proceeds > 0 && installment * n > proceeds) {
    for (let i = 0; i < 70; i++) {
      const mid = (low + high) / 2
      const pv = installment * -Math.expm1(-n * Math.log1p(mid)) / mid
      if (pv > proceeds) low = mid
      else high = mid
    }
  } else high = 0
  const schedule = {monthlyInstallment: installment, totalPrincipal:p, totalInterest:Math.max(0, installment*n-p), totalPayment:installment*n+fee, effectiveAnnualRatePercentage:Math.expm1(12*Math.log1p(high))*100, items}
  const income = Number(profile.monthlyIncome || 0) + Number(profile.secondaryIncome || 0)
  const existing = Number(profile.currentMonthlyInstallments || 0)
  const expenses = Number(profile.fixedMonthlyExpenses || 0)
  const obligations = installment + existing
  const dti = income > 0 ? obligations / income * 100 : 100
  const runway = expenses + obligations > 0 ? Number(profile.savings || 0) / (expenses + obligations) : 0
  const category = dti > 50 ? 'Critical' : dti >= 40 || runway < 1 ? 'High' : dti >= 35 ? 'Moderate' : 'Safe'
  const riskScore = Math.min(100, Math.round(dti * .9 + (runway < 1 ? 18 : 0) + (income < expenses + obligations ? 12 : 0)))
  return {
    schedule,
    affordability:{proposedInstallment: installment, existingInstallments:existing, totalDebtObligations:obligations, netMonthlyIncome:income, dtiPercentage:dti, disposableIncomeAfterInstallment:income-expenses-obligations, emergencyRunwayMonths:runway, affordabilityRisk:category},
    risk:{totalRiskScore:riskScore, category},
  }
}

// 11. Lightweight health probe used by the sidebar status dot to detect LoanLens.Api availability
export async function checkApiHealth(base: string): Promise<boolean> {
  const configured = (import.meta as ImportMeta & {env?: Record<string,string>}).env?.VITE_LOANLENS_API_URL
  const cleanBase = (base || configured || '').replace(/\/+$/, '')
  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3500)
    const response = await fetch(`${cleanBase}/healthz`, { method: 'GET', signal: controller.signal })
    window.clearTimeout(timer)
    // 200 (Healthy) or 503 (Degraded, e.g. Redis offline) both confirm the API server is reachable
    return response.status === 200 || response.status === 503
  } catch {
    return false
  }
}
