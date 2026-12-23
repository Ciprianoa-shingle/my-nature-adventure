
document.addEventListener("DOMContentLoaded", function () {

  // Welcome message
  console.log("Welcome to My Nature Adventure!");

  // Smooth navigation
  const navigationLinks = document.querySelectorAll("nav a");

  navigationLinks.forEach(function(link) {
    link.addEventListener("click", function() {
      console.log("Opening: " + link.textContent);
    });
  });

  // Explore button
  const exploreButton = document.querySelector(".btn");

  if (exploreButton) {
    exploreButton.addEventListener("click", function() {
      console.log("Let's explore nature!");
    });
  }

});
