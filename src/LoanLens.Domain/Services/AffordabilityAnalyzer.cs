using LoanLens.Domain.Enums;
using LoanLens.Domain.Localization;
using LoanLens.Domain.ValueObjects;

namespace LoanLens.Domain.Services;

public class AffordabilityAnalyzer : IAffordabilityAnalyzer
{
    public AffordabilityMetrics Analyze(FinancialProfile profile, decimal proposedInstallment, string language = "en")
    {
        ArgumentNullException.ThrowIfNull(profile);
        if (proposedInstallment < 0) throw new ArgumentOutOfRangeException(nameof(proposedInstallment), "Proposed installment cannot be negative.");

        var isAr = LoanLensLanguage.IsArabic(language);

        var netIncome = profile.TotalNetIncome;
        var totalDebtObligations = profile.CurrentMonthlyInstallments + proposedInstallment;
        
        var dti = netIncome > 0 
            ? Math.Round((totalDebtObligations / netIncome) * 100m, 2) 
            : 100m;

        var disposableIncome = netIncome - (profile.FixedMonthlyExpenses + totalDebtObligations);
        
        var totalMonthlyBurn = profile.FixedMonthlyExpenses + totalDebtObligations;
        var runwayMonths = totalMonthlyBurn > 0 
            ? Math.Round(profile.Savings / totalMonthlyBurn, 1) 
            : 0m;

        var riskFactors = new List<string>();
        RiskLevel risk;

        if (disposableIncome < 0)
        {
            risk = RiskLevel.Critical;
            riskFactors.Add(isAr
                ? "عجز مالي: الدخل المتبقي بعد سداد الأقساط والمصاريف بالسالب."
                : "Cash flow deficit: remaining income after installments and fixed expenses is negative.");
        }
        else if (dti > 50m)
        {
            risk = RiskLevel.Critical;
            riskFactors.Add(isAr
                ? $"نسبة عبء الدين ({dti}%) تتجاوز الحد الأقصى للبنك المركزي المصري (50%)."
                : $"Debt-to-income ratio ({dti}%) exceeds the Central Bank of Egypt maximum limit (50%).");
        }
        else if (dti > 40m)
        {
            risk = RiskLevel.High;
            riskFactors.Add(isAr
                ? $"نسبة عبء الدين ({dti}%) في منطقة الخطر العالية (أعلى من 40%)."
                : $"Debt-to-income ratio ({dti}%) is in the high-risk zone (above 40%).");
        }
        else if (dti > 35m)
        {
            risk = RiskLevel.Moderate;
            riskFactors.Add(isAr
                ? $"نسبة عبء الدين ({dti}%) في المنطقة المتوسطة (بين 35% و 40%)."
                : $"Debt-to-income ratio ({dti}%) is in the moderate zone (between 35% and 40%).");
        }
        else
        {
            risk = RiskLevel.Safe;
        }

        if (runwayMonths < 1.0m)
        {
            risk = (RiskLevel)Math.Max((int)risk, (int)RiskLevel.Critical);
            riskFactors.Add(isAr
                ? $"صندوق الطوارئ حرج جداً: يغطي {runwayMonths} شهر فقط (الحد الأدنى الآمن 3 شهور)."
                : $"Emergency fund is critical: covers only {runwayMonths} months (safe minimum is 3 months).");
        }
        else if (runwayMonths < 3.0m)
        {
            risk = (RiskLevel)Math.Max((int)risk, (int)RiskLevel.High);
            riskFactors.Add(isAr
                ? $"صندوق الطوارئ ضعيف: يغطي {runwayMonths} شهور فقط."
                : $"Emergency fund is thin: covers only {runwayMonths} months.");
        }

        if (profile.Stability == IncomeStability.Freelance)
        {
            if (risk == RiskLevel.Safe) risk = RiskLevel.Moderate;
            riskFactors.Add(isAr
                ? "طبيعة العمل الحر تتطلب هامش أمان أكبر لاحتمالية تذبذب الدخل."
                : "Freelance income requires a larger safety buffer due to potential cash flow volatility.");
        }

        if (!profile.HasHealthInsurance)
        {
            if (runwayMonths < 2.5m && risk == RiskLevel.Safe)
            {
                risk = RiskLevel.Moderate;
            }
            riskFactors.Add(isAr
                ? "غياب التأمين الصحي يفرض عبئاً إضافياً على صندوق الطوارئ لمواجهة تكاليف العلاج المفاجئ."
                : "Lack of health insurance adds extra pressure on the emergency fund for unexpected medical costs.");
        }

        string summary = risk switch
        {
            RiskLevel.Safe => isAr
                ? "القدرة المالية ممتازة: القسط ضمن الحدود الآمنة ويوجد فائض نقدي مريح."
                : "Strong affordability: the installment is within safe limits with a comfortable cash surplus.",
            RiskLevel.Moderate => isAr
                ? "القدرة المالية مقبولة بحذر: القسط يقترب من سقف الأمان، يوصى بمراقبة المصاريف."
                : "Cautiously acceptable: the installment is approaching the safety limit; monitoring expenses is recommended.",
            RiskLevel.High => isAr
                ? "مخاطرة عالية: القسط يضغط بشدة على الميزانية الشهرية وصندوق الطوارئ غير كافٍ."
                : "High risk: the installment heavily strains the monthly budget and the emergency fund is insufficient.",
            RiskLevel.Critical => isAr
                ? "غير مستحسن إطلاقاً: القرض يشكل خطراً وشيكاً للتعثر وتجاوز معايير الإقراض المسؤولة."
                : "Strongly discouraged: the loan poses an imminent default risk and exceeds responsible lending standards.",
            _ => isAr ? "تقييم غير محدد" : "Unspecified assessment"
        };

        return new AffordabilityMetrics(
            ProposedInstallment: proposedInstallment,
            ExistingInstallments: profile.CurrentMonthlyInstallments,
            TotalDebtObligations: totalDebtObligations,
            NetMonthlyIncome: netIncome,
            DtiPercentage: dti,
            DisposableIncomeAfterInstallment: disposableIncome,
            EmergencyRunwayMonths: runwayMonths,
            AffordabilityRisk: risk,
            SummaryMessage: summary,
            RiskFactors: riskFactors
        );
    }
}
