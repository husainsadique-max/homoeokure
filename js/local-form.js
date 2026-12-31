(function () {
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#button_start_treatment")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var response = document.querySelector(".start_treatment_response");
    if (response) {
      response.innerHTML = '<div class="alert alert-success" role="alert">Thank you. Our care team will call you back shortly.</div>';
    }
    var button = document.querySelector("#button_start_treatment");
    if (button) button.style.display = "none";
  }, true);
})();
