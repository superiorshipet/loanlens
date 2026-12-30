using ClosedXML.Excel;
using LoanLens.Application.Interfaces;
using LoanLens.Domain.Localization;
using LoanLens.Domain.ValueObjects;

namespace LoanLens.Infrastructure.Services;

public class LoanExcelExportService : IExcelExportService
{
    public byte[] ExportAmortizationScheduleToExcel(
        LoanParameters loan,
        AmortizationSchedule schedule,
        string? customerName = null,
        string language = "en")
    {
        ArgumentNullException.ThrowIfNull(loan);
        ArgumentNullException.ThrowIfNull(schedule);

        var isAr = LoanLensLanguage.IsArabic(language);
        var currency = isAr ? "ج.م" : "EGP";

        var pine = XLColor.FromHtml(BrandAssets.Pine);
        var pineDark = XLColor.FromHtml(BrandAssets.PineDark);
        var mint = XLColor.FromHtml(BrandAssets.Mint);
        var mintSoft = XLColor.FromHtml(BrandAssets.MintSoft);
        var canvas = XLColor.FromHtml(BrandAssets.Canvas);
        var line = XLColor.FromHtml(BrandAssets.Line);
        var ink = XLColor.FromHtml(BrandAssets.Ink);
        var muted = XLColor.FromHtml(BrandAssets.Muted);

        using var workbook = new XLWorkbook();
        var sheetName = isAr ? "جدول سداد القرض" : "Amortization Schedule";
        var ws = workbook.Worksheets.Add(sheetName);
        ws.Style.Font.FontName = isAr ? "Calibri" : "Calibri";
        ws.Style.Font.FontColor = ink;
        ws.ShowGridLines = true;

        if (isAr)
        {
            ws.RightToLeft = true;
        }

        // Branded Header Banner (rows 1-3)
        var bannerRange = ws.Range(1, 1, 3, 6);
        bannerRange.Style.Fill.BackgroundColor = mintSoft;
        bannerRange.Style.Border.BottomBorder = XLBorderStyleValues.Medium;
        bannerRange.Style.Border.BottomBorderColor = pine;
        ws.Row(1).Height = 20;
        ws.Row(2).Height = 22;
        ws.Row(3).Height = 16;

        // Embedded LoanLens Logo
        var logoBytes = BrandAssets.LogoBytes;
        if (logoBytes != null)
        {
            using var logoStream = new MemoryStream(logoBytes);
            var pic = ws.AddPicture(logoStream)
                .MoveTo(ws.Cell(1, 1), 6, 4)
                .WithSize(165, 41);
            pic.Name = "LoanLensLogo";
        }
        else
        {
            ws.Cell(2, 1).Value = "LoanLens";
            ws.Cell(2, 1).Style.Font.Bold = true;
            ws.Cell(2, 1).Style.Font.FontSize = 18;
            ws.Cell(2, 1).Style.Font.FontColor = pine;
        }

        ws.Range(1, 4, 2, 6).Merge();
        var titleCell = ws.Cell(1, 4);
        titleCell.Value = isAr ? "جدول استهلاك وسداد القرض" : "Loan Amortization Schedule";
        titleCell.Style.Font.Bold = true;
        titleCell.Style.Font.FontSize = 14;
        titleCell.Style.Font.FontColor = pineDark;
        titleCell.Style.Alignment.Horizontal = isAr ? XLAlignmentHorizontalValues.Left : XLAlignmentHorizontalValues.Right;
        titleCell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Bottom;

        ws.Range(3, 4, 3, 6).Merge();
        var subCell = ws.Cell(3, 4);
        subCell.Value = isAr ? $"تاريخ التقرير: {DateTime.UtcNow:yyyy-MM-dd}" : $"Generated: {DateTime.UtcNow:yyyy-MM-dd}";
        subCell.Style.Font.FontSize = 9.5;
        subCell.Style.Font.FontColor = muted;
        subCell.Style.Alignment.Horizontal = isAr ? XLAlignmentHorizontalValues.Left : XLAlignmentHorizontalValues.Right;
        subCell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Top;

        ws.Row(4).Height = 10;

        // Summary KPI Block (clean 2-column paired cards)
        var metaItems = new List<(string Label, string Value)>();
        if (!string.IsNullOrWhiteSpace(customerName))
            metaItems.Add((isAr ? "اسم العميل" : "Client Name", customerName));

        metaItems.Add((isAr ? "مبلغ القرض" : "Loan Principal", $"{loan.Principal:N2} {currency}"));
        metaItems.Add((isAr ? "المدة" : "Tenor", isAr ? $"{loan.TenorMonths} شهر" : $"{loan.TenorMonths} Months"));
        metaItems.Add((isAr ? "الفائدة السنوية" : "Annual Rate", $"{loan.AnnualInterestRatePercentage}% ({loan.CalculationMethod})"));
        metaItems.Add((isAr ? "الفائدة الفعلية (APR)" : "Effective APR", $"{schedule.EffectiveAnnualRatePercentage:0.0}%"));
        metaItems.Add((isAr ? "القسط الشهري" : "Monthly Installment", $"{schedule.MonthlyInstallment:N2} {currency}"));
        metaItems.Add((isAr ? "إجمالي الفائدة" : "Total Interest", $"{schedule.TotalInterest:N2} {currency}"));
        metaItems.Add((isAr ? "إجمالي السداد" : "Total Repayment", $"{schedule.TotalPayment:N2} {currency}"));

        int r = 5;
        for (int i = 0; i < metaItems.Count; i += 2)
        {
            ws.Row(r).Height = 20;

            var left = metaItems[i];
            ws.Cell(r, 1).Value = left.Label;
            ws.Cell(r, 1).Style.Font.Bold = true;
            ws.Cell(r, 1).Style.Font.FontSize = 9.5;
            ws.Cell(r, 1).Style.Font.FontColor = muted;
            ws.Cell(r, 1).Style.Fill.BackgroundColor = canvas;
            ws.Cell(r, 1).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;

            ws.Range(r, 2, r, 3).Merge();
            ws.Cell(r, 2).Value = left.Value;
            ws.Cell(r, 2).Style.Font.Bold = true;
            ws.Cell(r, 2).Style.Font.FontSize = 10;
            ws.Cell(r, 2).Style.Font.FontColor = left.Label.Contains("Installment") || left.Label.Contains("القسط") ? pine : ink;
            ws.Cell(r, 2).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;

            if (i + 1 < metaItems.Count)
            {
                var right = metaItems[i + 1];
                ws.Cell(r, 4).Value = right.Label;
                ws.Cell(r, 4).Style.Font.Bold = true;
                ws.Cell(r, 4).Style.Font.FontSize = 9.5;
                ws.Cell(r, 4).Style.Font.FontColor = muted;
                ws.Cell(r, 4).Style.Fill.BackgroundColor = canvas;
                ws.Cell(r, 4).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;

                ws.Range(r, 5, r, 6).Merge();
                ws.Cell(r, 5).Value = right.Value;
                ws.Cell(r, 5).Style.Font.Bold = true;
                ws.Cell(r, 5).Style.Font.FontSize = 10;
                ws.Cell(r, 5).Style.Font.FontColor = right.Label.Contains("Installment") || right.Label.Contains("القسط") ? pine : ink;
                ws.Cell(r, 5).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
            }

            ws.Range(r, 1, r, 6).Style.Border.OutsideBorder = XLBorderStyleValues.Thin;
            ws.Range(r, 1, r, 6).Style.Border.OutsideBorderColor = line;
            ws.Range(r, 1, r, 6).Style.Border.InsideBorder = XLBorderStyleValues.Thin;
            ws.Range(r, 1, r, 6).Style.Border.InsideBorderColor = line;
            r++;
        }

        ws.Row(r).Height = 12;
        r++;

        // Table Header
        int tableHeaderRow = r;
        ws.Row(tableHeaderRow).Height = 26;
        var headers = isAr
            ? new[] { "رقم القسط", "رصيد أول المدة", "قيمة القسط", "أصل القرض", "الفائدة المستحقة", "رصيد آخر المدة" }
            : new[] { "Month #", "Beginning Balance", "Installment", "Principal Portion", "Interest Portion", "Ending Balance" };

        for (int c = 1; c <= headers.Length; c++)
        {
            var cell = ws.Cell(tableHeaderRow, c);
            cell.Value = headers[c - 1];
            cell.Style.Font.Bold = true;
            cell.Style.Font.FontSize = 10;
            cell.Style.Font.FontColor = XLColor.White;
            cell.Style.Fill.BackgroundColor = pine;
            cell.Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
            cell.Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
            cell.Style.Border.BottomBorder = XLBorderStyleValues.Thin;
            cell.Style.Border.BottomBorderColor = pineDark;
        }

        // Table Data Rows
        int dataStartRow = tableHeaderRow + 1;
        int rowIdx = dataStartRow;

        foreach (var item in schedule.Items)
        {
            ws.Row(rowIdx).Height = 19;

            ws.Cell(rowIdx, 1).Value = item.Month;
            ws.Cell(rowIdx, 1).Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
            ws.Cell(rowIdx, 1).Style.Font.FontColor = muted;

            ws.Cell(rowIdx, 2).Value = (double)item.BeginningBalance;
            ws.Cell(rowIdx, 2).Style.NumberFormat.Format = "#,##0.00";

            ws.Cell(rowIdx, 3).Value = (double)item.InstallmentAmount;
            ws.Cell(rowIdx, 3).Style.NumberFormat.Format = "#,##0.00";
            ws.Cell(rowIdx, 3).Style.Font.Bold = true;
            ws.Cell(rowIdx, 3).Style.Font.FontColor = pineDark;

            ws.Cell(rowIdx, 4).Value = (double)item.PrincipalPortion;
            ws.Cell(rowIdx, 4).Style.NumberFormat.Format = "#,##0.00";

            ws.Cell(rowIdx, 5).Value = (double)item.InterestPortion;
            ws.Cell(rowIdx, 5).Style.NumberFormat.Format = "#,##0.00";

            ws.Cell(rowIdx, 6).Value = (double)item.EndingBalance;
            ws.Cell(rowIdx, 6).Style.NumberFormat.Format = "#,##0.00";

            var rowRange = ws.Range(rowIdx, 1, rowIdx, 6);
            if ((rowIdx - dataStartRow) % 2 == 1)
            {
                rowRange.Style.Fill.BackgroundColor = canvas;
            }
            rowRange.Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
            rowRange.Style.Border.BottomBorder = XLBorderStyleValues.Hair;
            rowRange.Style.Border.BottomBorderColor = line;

            rowIdx++;
        }

        // Summary Total Row
        int totalRow = rowIdx;
        ws.Row(totalRow).Height = 24;
        ws.Cell(totalRow, 1).Value = isAr ? "الإجمالي" : "Total";
        ws.Cell(totalRow, 1).Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;

        ws.Cell(totalRow, 3).FormulaA1 = $"SUM(C{dataStartRow}:C{totalRow - 1})";
        ws.Cell(totalRow, 3).Style.NumberFormat.Format = "#,##0.00";

        ws.Cell(totalRow, 4).FormulaA1 = $"SUM(D{dataStartRow}:D{totalRow - 1})";
        ws.Cell(totalRow, 4).Style.NumberFormat.Format = "#,##0.00";

        ws.Cell(totalRow, 5).FormulaA1 = $"SUM(E{dataStartRow}:E{totalRow - 1})";
        ws.Cell(totalRow, 5).Style.NumberFormat.Format = "#,##0.00";

        var totalRange = ws.Range(totalRow, 1, totalRow, 6);
        totalRange.Style.Font.Bold = true;
        totalRange.Style.Font.FontColor = pineDark;
        totalRange.Style.Fill.BackgroundColor = mint;
        totalRange.Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
        totalRange.Style.Border.TopBorder = XLBorderStyleValues.Thin;
        totalRange.Style.Border.TopBorderColor = pine;
        totalRange.Style.Border.BottomBorder = XLBorderStyleValues.Double;
        totalRange.Style.Border.BottomBorderColor = pine;

        // Freeze header row & enable filter for easy browsing
        ws.SheetView.FreezeRows(tableHeaderRow);
        ws.Range(tableHeaderRow, 1, totalRow - 1, 6).SetAutoFilter();

        // Balanced column widths with breathing room
        ws.Columns(1, 6).AdjustToContents();
        ws.Column(1).Width = Math.Max(ws.Column(1).Width, 14);
        for (int c = 2; c <= 6; c++)
        {
            ws.Column(c).Width = Math.Max(ws.Column(c).Width + 3, 18);
        }

        // Print-friendly landscape setup
        ws.PageSetup.PageOrientation = XLPageOrientation.Landscape;
        ws.PageSetup.FitToPages(1, 0);

        using var ms = new MemoryStream();
        workbook.SaveAs(ms);
        return ms.ToArray();
    }
}
