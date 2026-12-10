using DigitisedNc.Web.Controllers;
using DigitisedNc.Web.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;

namespace DigitisedNc.Web.UnitTests.Controllers;

[TestClass]
public sealed class HomeControllerTests
{
    [TestMethod]
    public void IndexReturnsTheIndexView()
    {
        var controller = new HomeController();

        var result = controller.Index();

        Assert.IsInstanceOfType<ViewResult>(result);
    }

    [TestMethod]
    public void ErrorUsesTheTraceIdentifierAsTheRequestId()
    {
        var httpContext = Substitute.For<HttpContext>();
        httpContext.TraceIdentifier.Returns("trace-id");

        var tempData = Substitute.For<ITempDataDictionary>();
        var tempDataFactory = Substitute.For<ITempDataDictionaryFactory>();
        tempDataFactory.GetTempData(httpContext).Returns(tempData);

        var services = new ServiceCollection()
            .AddSingleton(tempDataFactory)
            .BuildServiceProvider();
        httpContext.RequestServices.Returns(services);

        var controller = new HomeController
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = httpContext
            }
        };

        var result = controller.Error();

        var viewResult = result as ViewResult;
        Assert.IsNotNull(viewResult);
        var model = viewResult.Model as ErrorViewModel;
        Assert.IsNotNull(model);
        Assert.AreEqual("trace-id", model.RequestId);
        Assert.IsTrue(model.ShowRequestId);
    }
}
