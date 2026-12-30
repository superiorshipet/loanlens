using LoanLens.Application.DTOs;
using LoanLens.Application.Interfaces;
using LoanLens.Domain.Enums;
using LoanLens.Domain.Localization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LoanLens.Infrastructure.Services;

public class LoanPdfReportService : IPdfReportService
{
    static LoanPdfReportService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        QuestPDF.Settings.UseSystemFonts = true;
        QuestPDF.Settings.ThrowOnMissingTextGlyphs = false;
        QuestPDF.Settings.ThrowOnMissingFontFamilies = false;

        var fontPaths = new[]
        {
            "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf",
            "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
        };

        foreach (var path in fontPaths)
        {
            if (File.Exists(path))
            {
                try
                {
                    using var stream = File.OpenRead(path);
                    QuestPDF.Drawing.FontManager.RegisterFontFromStream(stream);
                }
                catch
                {
                    // Fallback to system fonts
                }
            }
        }
    }

    public byte[] GenerateReportPdf(ComprehensiveLoanReportDto report, string? customerName = null, string language = "en")
    {
        ArgumentNullException.ThrowIfNull(report);

        var isAr = LoanLensLanguage.IsArabic(language);
        var currency = isAr ? "ج.م" : "EGP";

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(28);
                page.PageColor("#ffffff");
                page.DefaultTextStyle(x => x.FontFamily("Noto Sans Arabic", "DejaVu Sans", "Arial").FontSize(9.5f).FontColor(BrandAssets.Ink));

                // Branded Header
                page.Header().Element(c => ComposeHeader(c, report, customerName, isAr));

                // Content
                page.Content().Element(c => ComposeContent(c, report, isAr, currency));

                // Footer
                page.Footer().Element(c => ComposeFooter(c, isAr));
            });
        });

        return document.GeneratePdf();
    }

    private static void ComposeHeader(IContainer container, ComprehensiveLoanReportDto report, string? customerName, bool isAr)
    {
        container.Column(col =>
        {
            col.Item().PaddingBottom(10).Row(row =>
            {
                row.RelativeItem(3).Row(brandRow =>
                {
                    var logo = BrandAssets.LogoBytes;
                    if (logo != null)
                    {
                        brandRow.ConstantItem(150).AlignMiddle().Image(logo).FitWidth();
                    }
                    else
                    {
                        brandRow.RelativeItem().AlignMiddle().Text("LoanLens")
                            .FontSize(22).Bold().FontColor(BrandAssets.Pine);
                    }
                });

                row.RelativeItem(2.2f).AlignRight().AlignMiddle().Column(meta =>
                {
                    meta.Item().AlignRight().Text(isAr ? "تقرير تحليل القروض والمخاطر" : "Loan Intelligence Report")
                        .FontSize(11).Bold().FontColor(BrandAssets.Pine);
                    meta.Item().AlignRight().PaddingTop(2).Text(isAr ? $"التاريخ: {DateTime.UtcNow:yyyy-MM-dd}" : $"Date: {DateTime.UtcNow:yyyy-MM-dd}")
                        .FontSize(8.5f).FontColor(BrandAssets.Muted);
                    if (!string.IsNullOrWhiteSpace(customerName))
                    {
                        meta.Item().AlignRight().PaddingTop(1).Text(isAr ? $"العميل: {customerName}" : $"Client: {customerName}")
                            .FontSize(9).Bold().FontColor(BrandAssets.Ink);
                    }
                });
            });

            // Pine botanical accent divider
            col.Item().Height(2.5f).Background(BrandAssets.Pine);
        });
    }

    private static void ComposeContent(IContainer container, ComprehensiveLoanReportDto report, bool isAr, string currency)
    {
        container.PaddingVertical(14).Column(column =>
        {
            column.Spacing(12);

            // 1. Verdict & Risk Score Card
            column.Item().Element(c => ComposeVerdictBanner(c, report, isAr));

            // 2. Financial Metrics Matrix (4 Key Cards)
            column.Item().Element(c => ComposeMetricsGrid(c, report, isAr, currency));

            // 3. Stress Testing Summary Table
            column.Item().Element(c => ComposeStressTestTable(c, report, isAr));

            // 4. Monte Carlo Simulation Highlights
            column.Item().Element(c => ComposeMonteCarloSection(c, report, isAr, currency));

            // 5. Alternatives Comparison Table
            if (report.Recommendation.TopAlternatives.Count > 0)
            {
                column.Item().Element(c => ComposeAlternativesTable(c, report, isAr, currency));
            }

            // 6. Repayment Strategies Comparison Table
            if (report.Recommendation.Strategies.Count > 0)
            {
                column.Item().Element(c => ComposeRepaymentStrategiesTable(c, report, isAr, currency));
            }

            // 7. Actionable Advice
            column.Item().Element(c => ComposeAdviceSection(c, report, isAr));

            // 8. AI Narrative Advisor Briefing (if available)
            if (report.AiNarrative != null)
            {
                column.Item().Element(c => ComposeAiNarrativeSection(c, report.AiNarrative, isAr));
            }
        });
    }

    private static void ComposeVerdictBanner(IContainer container, ComprehensiveLoanReportDto report, bool isAr)
    {
        var risk = report.RiskEvaluation;
        var verdict = report.Recommendation;

        var (bgColor, borderColor, accentColor) = risk.Category switch
        {
            RiskLevel.Safe => (BrandAssets.MintSoft, BrandAssets.MintBorder, BrandAssets.Pine),
            RiskLevel.Moderate => (BrandAssets.WarnBg, "#f3d18a", BrandAssets.WarnText),
            RiskLevel.High => (BrandAssets.WarnBg, "#eab366", BrandAssets.WarnText),
            _ => (BrandAssets.DangerBg, "#f5b7b7", BrandAssets.DangerText)
        };

        container.Border(1).BorderColor(borderColor).Background(bgColor).Padding(13).Row(row =>
        {
            row.RelativeItem(3.2f).Column(col =>
            {
                col.Item().Text(verdict.VerdictHeadline).FontSize(12.5f).Bold().FontColor(accentColor);
                col.Item().PaddingTop(4).Text(verdict.DetailedReasoning).FontSize(9f).LineHeight(1.35f).FontColor(BrandAssets.Ink);
            });

            row.ConstantItem(96).AlignRight().AlignMiddle().BorderLeft(1).BorderColor(borderColor).PaddingLeft(10).Column(col =>
            {
                col.Item().AlignCenter().Text(isAr ? "مؤشر المخاطر" : "RISK SCORE").FontSize(7.5f).Bold().FontColor(BrandAssets.Muted);
                col.Item().AlignCenter().PaddingTop(2).Text($"{risk.TotalRiskScore:0}/100").FontSize(19).Bold().FontColor(accentColor);
                col.Item().AlignCenter().PaddingTop(1).Text(risk.RiskLabel).FontSize(8.5f).Bold().FontColor(accentColor);
            });
        });
    }

    private static void ComposeMetricsGrid(IContainer container, ComprehensiveLoanReportDto report, bool isAr, string currency)
    {
        container.Row(row =>
        {
            row.Spacing(8);

            static void MetricCard(RowDescriptor r, string label1, string val1, string val1Color, string label2, string val2, string val2Color)
            {
                r.RelativeItem().Border(0.75f).BorderColor(BrandAssets.Line).Background(BrandAssets.Canvas).Padding(9).Column(col =>
                {
                    col.Item().Text(label1).FontSize(7.5f).FontColor(BrandAssets.Muted);
                    col.Item().PaddingTop(1).Text(val1).FontSize(11).Bold().FontColor(val1Color);
                    col.Item().PaddingTop(6).LineHorizontal(0.5f).LineColor(BrandAssets.Line);
                    col.Item().PaddingTop(5).Text(label2).FontSize(7.5f).FontColor(BrandAssets.Muted);
                    col.Item().PaddingTop(1).Text(val2).FontSize(10.5f).Bold().FontColor(val2Color);
                });
            }

            MetricCard(
                row,
                isAr ? "مبلغ القرض المطلوب" : "Requested Principal",
                $"{report.LoanDetails.Principal:N0} {currency}",
                BrandAssets.Ink,
                isAr ? "القسط الشهري" : "Monthly Installment",
                $"{report.AmortizationSchedule.MonthlyInstallment:N0} {currency}",
                BrandAssets.Pine
            );

            MetricCard(
                row,
                isAr ? "نسبة الدين للدخل (DTI)" : "Debt-to-Income (DTI)",
                $"{report.Affordability.DtiPercentage:0.0}%",
                report.Affordability.DtiPercentage > 40 ? BrandAssets.DangerText : BrandAssets.Pine,
                isAr ? "الدخل المتبقي بعد القسط" : "Net Disposable Income",
                $"{report.Affordability.DisposableIncomeAfterInstallment:N0} {currency}",
                BrandAssets.Ink
            );

            MetricCard(
                row,
                isAr ? "المدة وسعر الفائدة" : "Tenor & Annual Rate",
                isAr ? $"{report.LoanDetails.TenorMonths} شهر @ {report.LoanDetails.AnnualInterestRatePercentage}%" : $"{report.LoanDetails.TenorMonths} mo @ {report.LoanDetails.AnnualInterestRatePercentage}%",
                BrandAssets.Ink,
                isAr ? "الفائدة الفعلية (APR)" : "Effective APR",
                $"{report.AmortizationSchedule.EffectiveAnnualRatePercentage:0.0}%",
                BrandAssets.Pine
            );

            MetricCard(
                row,
                isAr ? "شهور الأمان" : "Emergency Runway",
                isAr ? $"{report.Affordability.EmergencyRunwayMonths:0.0} شهور" : $"{report.Affordability.EmergencyRunwayMonths:0.0} months",
                BrandAssets.Ink,
                isAr ? "إجمالي الفائدة المدفوعة" : "Total Interest Paid",
                $"{report.AmortizationSchedule.TotalInterest:N0} {currency}",
                BrandAssets.Ink
            );
        });
    }

    private static void SectionTitle(IContainer container, string title)
    {
        container.PaddingBottom(4).Row(row =>
        {
            row.ConstantItem(3).Height(13).Background(BrandAssets.Pine);
            row.RelativeItem().PaddingLeft(6).AlignMiddle().Text(title).FontSize(10.5f).Bold().FontColor(BrandAssets.PineDark);
        });
    }

    private static void ComposeStressTestTable(IContainer container, ComprehensiveLoanReportDto report, bool isAr)
    {
        container.Column(col =>
        {
            col.Item().Element(c => SectionTitle(c, isAr ? "نتائج اختبارات الضغط والأزمات المالية" : "Financial Stress Testing Shocks"));

            col.Item().Border(0.75f).BorderColor(BrandAssets.Line).Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn(3);
                    columns.RelativeColumn(1.1f);
                    columns.RelativeColumn(4);
                });

                table.Header(header =>
                {
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "السيناريو" : "Scenario").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "الحالة" : "Status").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "التأثير والأثر على المدخرات" : "Shock Impact & Reserve Status").Bold().FontSize(8.5f).FontColor("#ffffff");
                });

                for (int i = 0; i < report.StressTest.Scenarios.Count; i++)
                {
                    var s = report.StressTest.Scenarios[i];
                    var rowBg = i % 2 == 1 ? BrandAssets.Canvas : "#ffffff";
                    var statusColor = s.IsSurviving ? BrandAssets.Pine : BrandAssets.DangerText;
                    var statusText = s.IsSurviving ? (isAr ? "نجاح" : "Survived") : (isAr ? "تعثر" : "Defaulted");

                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(s.ScenarioName).FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(statusText).Bold().FontColor(statusColor).FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(s.ImpactDescription).FontSize(8.5f).FontColor(BrandAssets.Muted);
                }
            });
        });
    }

    private static void ComposeMonteCarloSection(IContainer container, ComprehensiveLoanReportDto report, bool isAr, string currency)
    {
        var mc = report.MonteCarlo;

        container.Border(0.75f).BorderColor(BrandAssets.MintBorder).Background(BrandAssets.MintSoft).Padding(10).Column(col =>
        {
            col.Item().Text(isAr
                ? $"محاكاة مونت كارلو العشوائية ({mc.TotalIterations:N0} مسار محاكى)"
                : $"Monte Carlo Stochastic Simulation ({mc.TotalIterations:N0} Paths)")
                .FontSize(10).Bold().FontColor(BrandAssets.PineDark);

            col.Item().PaddingTop(6).Row(row =>
            {
                row.RelativeItem().Column(c =>
                {
                    c.Item().Text(isAr ? "احتمالية التعثر" : "Default Probability").FontSize(7.5f).FontColor(BrandAssets.Muted);
                    c.Item().Text($"{mc.DefaultProbabilityPercentage:0.0}%").FontSize(12).Bold()
                        .FontColor(mc.DefaultProbabilityPercentage > 10 ? BrandAssets.DangerText : BrandAssets.Pine);
                });

                var peakText = mc.PeakRiskMonth.HasValue
                    ? (isAr ? $"الشهر {mc.PeakRiskMonth}" : $"Month {mc.PeakRiskMonth}")
                    : (isAr ? "لا يوجد" : "None");
                row.RelativeItem().Column(c =>
                {
                    c.Item().Text(isAr ? "أخطر شهر متوقع" : "Peak Risk Month").FontSize(7.5f).FontColor(BrandAssets.Muted);
                    c.Item().Text(peakText).FontSize(11).Bold().FontColor(BrandAssets.Ink);
                });

                row.RelativeItem().Column(c =>
                {
                    c.Item().Text(isAr ? "متوسط الرصيد النهائي" : "Median Ending Savings").FontSize(7.5f).FontColor(BrandAssets.Muted);
                    c.Item().Text($"{mc.MedianEndingSavings:N0} {currency}").FontSize(11).Bold().FontColor(BrandAssets.Ink);
                });
            });
        });
    }

    private static void ComposeAlternativesTable(IContainer container, ComprehensiveLoanReportDto report, bool isAr, string currency)
    {
        container.Column(col =>
        {
            col.Item().Element(c => SectionTitle(c, isAr ? "مقارنة البدائل المتاحة في السوق المصري" : "Egyptian Market Alternatives"));

            col.Item().Border(0.75f).BorderColor(BrandAssets.Line).Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn(3);
                    columns.RelativeColumn(1.6f);
                    columns.RelativeColumn(1.4f);
                    columns.RelativeColumn(2);
                });

                table.Header(header =>
                {
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "الجهة والمنتج" : "Provider & Product").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "القسط الشهري" : "Monthly Payment").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "الفائدة الفعلية" : "Effective APR").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "مقارنة بالقرض الحالي" : "vs Current Loan").Bold().FontSize(8.5f).FontColor("#ffffff");
                });

                var alts = report.Recommendation.TopAlternatives.Take(4).ToList();
                for (int i = 0; i < alts.Count; i++)
                {
                    var alt = alts[i];
                    var rowBg = i % 2 == 1 ? BrandAssets.Canvas : "#ffffff";
                    var diffText = alt.IsCheaperThanCurrent
                        ? (isAr ? $"أرخص بـ {alt.CostDifferenceComparedToCurrent:N0} {currency}" : $"Saves {alt.CostDifferenceComparedToCurrent:N0} {currency}")
                        : (isAr ? $"أغلى بـ {alt.CostDifferenceComparedToCurrent:N0} {currency}" : $"+{alt.CostDifferenceComparedToCurrent:N0} {currency}");
                    var diffColor = alt.IsCheaperThanCurrent ? BrandAssets.Pine : BrandAssets.Muted;

                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text($"{alt.Product.ProviderName}").FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text($"{alt.MonthlyInstallment:N0} {currency}").FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text($"{alt.EffectiveAprPercentage:0.0}%").FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(diffText).Bold().FontColor(diffColor).FontSize(8.5f);
                }
            });
        });
    }

    private static void ComposeRepaymentStrategiesTable(IContainer container, ComprehensiveLoanReportDto report, bool isAr, string currency)
    {
        container.Column(col =>
        {
            col.Item().Element(c => SectionTitle(c, isAr ? "خيارات واستراتيجيات السداد البديلة" : "Alternative Repayment Strategies"));

            col.Item().Border(0.75f).BorderColor(BrandAssets.Line).Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn(3.2f);
                    columns.RelativeColumn(1.6f);
                    columns.RelativeColumn(1.2f);
                    columns.RelativeColumn(1.7f);
                    columns.RelativeColumn(2.0f);
                });

                table.Header(header =>
                {
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "الخطة" : "Strategy").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "القسط" : "Monthly").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "المدة" : "Term").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "غرامة السداد" : "Early Fee").Bold().FontSize(8.5f).FontColor("#ffffff");
                    header.Cell().Background(BrandAssets.Pine).PaddingVertical(6).PaddingHorizontal(7).Text(isAr ? "صافي الأثر" : "Net Benefit").Bold().FontSize(8.5f).FontColor("#ffffff");
                });

                for (int i = 0; i < report.Recommendation.Strategies.Count; i++)
                {
                    var strat = report.Recommendation.Strategies[i];
                    var rowBg = i % 2 == 1 ? BrandAssets.Canvas : "#ffffff";
                    var benefitColor = strat.NetFinancialBenefit > 0
                        ? BrandAssets.Pine
                        : (strat.NetFinancialBenefit < 0 ? BrandAssets.DangerText : BrandAssets.Muted);
                    var benefitText = strat.NetFinancialBenefit > 0
                        ? $"+{strat.NetFinancialBenefit:N0} {currency}"
                        : (strat.NetFinancialBenefit < 0
                            ? $"{strat.NetFinancialBenefit:N0} {currency}"
                            : (isAr ? "الأساس" : "Baseline"));

                    var termText = isAr ? $"{strat.TotalMonthsToPayoff} شهر" : $"{strat.TotalMonthsToPayoff} mo";
                    var feeText = strat.EarlySettlementFeePaid > 0 ? $"{strat.EarlySettlementFeePaid:N0} {currency}" : (isAr ? "لا يوجد" : "None");

                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(strat.StrategyName).FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text($"{strat.MonthlyPayment:N0} {currency}").FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(termText).FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(feeText).FontSize(8.5f);
                    table.Cell().Background(rowBg).BorderBottom(0.5f).BorderColor(BrandAssets.Line).PaddingVertical(5).PaddingHorizontal(7).Text(benefitText).Bold().FontColor(benefitColor).FontSize(8.5f);
                }
            });
        });
    }

    private static void ComposeAdviceSection(IContainer container, ComprehensiveLoanReportDto report, bool isAr)
    {
        container.Border(0.75f).BorderColor(BrandAssets.Line).Background(BrandAssets.Canvas).Padding(10).Column(col =>
        {
            col.Item().Text(isAr ? "نصائح عملية هامة" : "Key Actionable Advice").FontSize(10).Bold().FontColor(BrandAssets.PineDark);
            foreach (var advice in report.Recommendation.KeyActionableAdvice)
            {
                col.Item().PaddingTop(3).Text($"• {advice}").FontSize(8.5f).LineHeight(1.3f).FontColor(BrandAssets.Ink);
            }
        });
    }

    private static void ComposeAiNarrativeSection(IContainer container, LoanNarrativeAdvice ai, bool isAr)
    {
        container.Border(1).BorderColor(BrandAssets.MintBorder).Background(BrandAssets.MintSoft).Padding(11).Column(col =>
        {
            col.Item().Text(isAr ? "موجز المستشار المالي الذكي" : "AI Financial Advisor Briefing")
                .FontSize(10.5f).Bold().FontColor(BrandAssets.PineDark);

            if (!string.IsNullOrWhiteSpace(ai.DirectQuestionAnswer))
            {
                col.Item().PaddingTop(6).Border(0.75f).BorderColor(BrandAssets.Pine).Background("#ffffff").Padding(7).Column(dc =>
                {
                    dc.Item().Text(isAr ? "إجابة مباشرة على سؤالك" : "Direct Answer to Your Question").FontSize(8).Bold().FontColor(BrandAssets.Pine);
                    dc.Item().PaddingTop(2).Text(ai.DirectQuestionAnswer).FontSize(8.5f).Bold().LineHeight(1.3f).FontColor(BrandAssets.Ink);
                });
            }

            if (!string.IsNullOrWhiteSpace(ai.ExecutiveSummary))
            {
                col.Item().PaddingTop(6).Text(ai.ExecutiveSummary).FontSize(8.5f).LineHeight(1.35f).FontColor(BrandAssets.Ink);
            }

            if (ai.KeyStrengths.Count > 0)
            {
                col.Item().PaddingTop(6).Text(isAr ? "أبرز عوامل الأمان المالي:" : "Key Financial Strengths:").Bold().FontSize(8.5f).FontColor(BrandAssets.Pine);
                foreach (var s in ai.KeyStrengths)
                {
                    col.Item().PaddingTop(1.5f).Text($"• {s}").FontSize(8f).FontColor(BrandAssets.Ink);
                }
            }

            if (ai.VulnerabilitiesAndWarnings.Count > 0)
            {
                col.Item().PaddingTop(6).Text(isAr ? "المخاطر ونقاط الضعف:" : "Warnings & Risks:").Bold().FontSize(8.5f).FontColor(BrandAssets.DangerText);
                foreach (var w in ai.VulnerabilitiesAndWarnings)
                {
                    col.Item().PaddingTop(1.5f).Text($"• {w}").FontSize(8f).FontColor(BrandAssets.Ink);
                }
            }

            if (ai.ActionPlanSteps.Count > 0)
            {
                col.Item().PaddingTop(6).Text(isAr ? "خطة العمل الموصى بها:" : "Recommended Action Plan:").Bold().FontSize(8.5f).FontColor(BrandAssets.PineDark);
                for (int i = 0; i < ai.ActionPlanSteps.Count; i++)
                {
                    col.Item().PaddingTop(1.5f).Text($"{i + 1}. {ai.ActionPlanSteps[i]}").FontSize(8f).FontColor(BrandAssets.Ink);
                }
            }

            if (!string.IsNullOrWhiteSpace(ai.EgyptianMarketInsight))
            {
                col.Item().PaddingTop(6).Border(0.75f).BorderColor(BrandAssets.MintBorder).Background("#ffffff").Padding(6).Column(mc =>
                {
                    mc.Item().Text(isAr ? "رؤية في السوق المصرفي المصري" : "Egyptian Market Insight").Bold().FontSize(8f).FontColor(BrandAssets.Pine);
                    mc.Item().PaddingTop(1.5f).Text(ai.EgyptianMarketInsight).FontSize(8f).LineHeight(1.3f).FontColor(BrandAssets.Muted);
                });
            }
        });
    }

    private static void ComposeFooter(IContainer container, bool isAr)
    {
        container.Column(col =>
        {
            col.Item().LineHorizontal(0.75f).LineColor(BrandAssets.Line);
            col.Item().PaddingTop(5).Row(row =>
            {
                row.RelativeItem(3).Text(isAr
                    ? "LoanLens · تقرير استرشادي للتخطيط المالي"
                    : "LoanLens · Financial Planning Report")
                    .FontSize(7.5f).FontColor(BrandAssets.Muted);

                row.RelativeItem(1).AlignRight().Text(x =>
                {
                    x.DefaultTextStyle(t => t.FontSize(7.5f).FontColor(BrandAssets.Muted));
                    if (isAr)
                    {
                        x.Span("صفحة ");
                        x.CurrentPageNumber();
                        x.Span(" من ");
                        x.TotalPages();
                    }
                    else
                    {
                        x.Span("Page ");
                        x.CurrentPageNumber();
                        x.Span(" of ");
                        x.TotalPages();
                    }
                });
            });
        });
    }
}
