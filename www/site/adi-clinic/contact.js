// Writes the visitor's message from what they pick, and puts it in the WhatsApp and email links. Nothing leaves the page
// until the visitor opens one of them. Without this script, the links carry the message the page starts with.
(function () {
  "use strict";
  var writer = document.querySelector(".writer");
  var message = document.getElementById("message");
  var whatsapp = document.getElementById("whatsapp");
  var email = document.getElementById("email");
  var visitorName = document.getElementById("visitor-name");

  function write() {
    var sentences = [writer.dataset.hello];
    var name = visitorName.value.trim();
    if (name) {
      sentences.push(writer.dataset.name.replace("{name}", function () { return name; }));
    }
    writer.querySelectorAll("input:checked").forEach(function (input) { sentences.push(input.value); });
    var text = sentences.join(" ");
    message.textContent = text;
    whatsapp.href = whatsapp.href.split("?")[0] + "?text=" + encodeURIComponent(text);
    email.href = email.href.replace(/body=.*$/, function () { return "body=" + encodeURIComponent(text); });
  }

  writer.addEventListener("input", write);
  // A browser that restores the visitor's earlier picks does so without an event.
  window.addEventListener("pageshow", write);
})();
