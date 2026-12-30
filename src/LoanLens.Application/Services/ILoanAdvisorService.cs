using LoanLens.Application.DTOs;
using LoanLens.Domain.ValueObjects;

namespace LoanLens.Application.Services;

public interface ILoanAdvisorService
{
    AmortizationSchedule CalculateSchedule(LoanInputDto loanDto);
    AffordabilityMetrics AnalyzeAffordability(UserProfileDto profileDto, LoanInputDto loanDto, string language = "en");
    StressTestSummary RunStressTest(UserProfileDto profileDto, LoanInputDto loanDto, string language = "en");
    MonteCarloSimulationResult RunMonteCarlo(UserProfileDto profileDto, LoanInputDto loanDto, int iterations = 5000, MonteCarloOptionsDto? options = null);
    ComprehensiveLoanReportDto GenerateFullReport(LoanAnalysisRequestDto request, string language = "en");
    IReadOnlyList<LoanProduct> GetLoanCatalog(string language = "en");
    ScenarioComparisonResultDto CompareScenarios(ScenarioComparisonRequestDto request, string language = "en");
    ScenarioComparisonResultDto CompareReports(ComprehensiveLoanReportDto reportA, ComprehensiveLoanReportDto reportB, string scenarioAName = "Scenario A", string scenarioBName = "Scenario B", string language = "en");
    BorrowingCapacityResult CalculateBorrowingCapacity(BorrowingCapacityRequestDto request, string language = "en");
    DebtConsolidationResult AnalyzeDebtConsolidation(DebtConsolidationRequestDto request, string language = "en");
    RateSensitivitySummary AnalyzeRateSensitivity(RateSensitivityRequestDto request, string language = "en");
}
