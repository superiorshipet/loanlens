using System.ComponentModel.DataAnnotations;
using LoanLens.Domain.Enums;

namespace LoanLens.Application.DTOs;

public record UpdateProfileRequestDto(
    [MinLength(2)] string? FullName = null,
    int? Age = null,
    IncomeStability? Stability = null,
    decimal? MonthlyIncome = null,
    decimal? FixedMonthlyExpenses = null,
    decimal? CurrentMonthlyInstallments = null,
    decimal? Savings = null,
    int? DependentsCount = null,
    bool? HasHealthInsurance = null,
    decimal? SecondaryIncome = null,
    string? AvatarDataUrl = null,
    bool RemoveAvatar = false
);
