import XCTest

// Un dedo que obedece: pide órdenes a iphone.mjs (en este mismo Mac) y las hace sobre Safari. Lo que se prueba y lo que se espera está allí.
final class Dedo: XCTestCase {
  func pide(_ ruta: String) -> [String: Any]? {
    var sale: [String: Any]?; let s = DispatchSemaphore(value: 0)
    var r = URLRequest(url: URL(string: "http://localhost:8099" + ruta)!); r.timeoutInterval = 90
    URLSession.shared.dataTask(with: r) { d, _, _ in if let d = d { sale = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] }; s.signal() }.resume()
    s.wait(); return sale
  }
  func testDedo() {
    continueAfterFailure = true
    let app = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); app.activate()
    func n(_ v: Any?) -> Double { (v as? NSNumber)?.doubleValue ?? 0 }
    func punto(_ x: Any?, _ y: Any?) -> XCUICoordinate { app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: n(x), dy: n(y))) }
    var sin = 0
    while sin < 20 {
      guard let o = pide("/__orden"), let t = o["t"] as? String else { sin += 1; sleep(1); continue }
      sin = 0; var dice = ""
      switch t {
      case "toca": punto(o["x0"], o["y0"]).tap()
      case "arrastra": punto(o["x0"], o["y0"]).press(forDuration: 0.03, thenDragTo: punto(o["x1"], o["y1"]), withVelocity: XCUIGestureVelocity(rawValue: CGFloat(n(o["v"]))), thenHoldForDuration: 0)
      case "escribe": _ = app.keyboards.firstMatch.waitForExistence(timeout: 5); let c = app.buttons["Continue"]; if c.exists { c.tap(); sleep(1) }   // el consejo que iOS enseña la primera vez
        if app.keyboards.firstMatch.exists { app.typeText(o["texto"] as? String ?? "") } else { dice = "?mal=no-sale-el-teclado" }   // escribir sin teclado acaba con la prueba entera
      case "aviso": let a = app.alerts.firstMatch; if a.exists { dice = "?aviso=" + (a.label.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? "un-aviso"); a.buttons.firstMatch.tap() }
      case "fin": _ = pide("/__hecho"); return
      default: break
      }
      _ = pide("/__hecho" + dice)
    }
  }
}
