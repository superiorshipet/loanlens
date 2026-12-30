using System.Reflection;

namespace LoanLens.Infrastructure.Services;

internal static class BrandAssets
{
    public const string Pine = "#195441";
    public const string PineDark = "#123d30";
    public const string Mint = "#d9f2e2";
    public const string MintSoft = "#e9f5ee";
    public const string MintBorder = "#bedac5";
    public const string Canvas = "#f7f9f5";
    public const string Line = "#dce7df";
    public const string Ink = "#142922";
    public const string Muted = "#52665d";
    public const string WarnBg = "#fef3c7";
    public const string WarnText = "#92400e";
    public const string DangerBg = "#fef2f2";
    public const string DangerText = "#991b1b";

    private static readonly Lazy<byte[]?> LogoBytesLazy = new(LoadLogo);

    public static byte[]? LogoBytes => LogoBytesLazy.Value;

    private static byte[]? LoadLogo()
    {
        try
        {
            var assembly = Assembly.GetExecutingAssembly();
            var resourceName = assembly.GetManifestResourceNames()
                .FirstOrDefault(n => n.EndsWith("logo-light.png", StringComparison.OrdinalIgnoreCase));
            if (resourceName is null) return null;

            using var stream = assembly.GetManifestResourceStream(resourceName);
            if (stream is null) return null;

            using var ms = new MemoryStream();
            stream.CopyTo(ms);
            return ms.ToArray();
        }
        catch
        {
            return null;
        }
    }
}
