using DigitisedNc.Web.Models;

namespace DigitisedNc.Web.UnitTests.Models;

[TestClass]
public sealed class ErrorViewModelTests
{
    [TestMethod]
    public void ShowRequestIdIsTrueWhenRequestIdIsSet()
    {
        var model = new ErrorViewModel { RequestId = "request-id" };

        Assert.IsTrue(model.ShowRequestId);
    }

    [TestMethod]
    [DataRow(null)]
    [DataRow("")]
    [DataRow("   ")]
    public void ShowRequestIdIsFalseWhenRequestIdIsMissing(string? requestId)
    {
        var model = new ErrorViewModel { RequestId = requestId };

        Assert.IsFalse(model.ShowRequestId);
    }
}
