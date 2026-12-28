
/* =====================================
   MY NATURE ADVENTURE - MOUNT MAKILING
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.getElementById("gallery");
  const photoInput = document.getElementById("photoInput");
  const uploadButton = document.getElementById("uploadButton");
  const storyForm = document.getElementById("storyForm");
  const storiesContainer = document.getElementById("storiesContainer");
  const messageForm = document.getElementById("messageForm");
  const messagesContainer = document.getElementById("messagesContainer");
  const mascot = document.querySelector(".mountain-mascot");

  // Load saved information from this browser
  let photos = JSON.parse(localStorage.getItem("makilingPhotos") || "[]");
  let stories = JSON.parse(localStorage.getItem("makilingStories") || "[]");
  let messages = JSON.parse(localStorage.getItem("makilingMessages") || "[]");

  function saveData() {
    localStorage.setItem("makilingPhotos", JSON.stringify(photos));
    localStorage.setItem("makilingStories", JSON.stringify(stories));
    localStorage.setItem("makilingMessages", JSON.stringify(messages));
  }

  function celebrate() {
    if (!mascot) return;
    mascot.classList.remove("happy-bounce");
    void mascot.offsetWidth;
    mascot.classList.add("happy-bounce");
  }

  // PHOTO GALLERY
  function renderPhotos() {
    if (!gallery) return;
    gallery.innerHTML = "";

    photos.forEach((photo, index) => {
      const card = document.createElement("article");
      card.className = "photo-card";

      const image = document.createElement("img");
      image.src = photo.image;
      image.alt = photo.caption || "Mount Makiling nature photo";

      const caption = document.createElement("p");
      caption.textContent = photo.caption || "A beautiful nature memory";

      const likeButton = document.createElement("button");
      likeButton.type = "button";
      likeButton.textContent = `❤️ ${photo.likes || 0} Likes`;

      likeButton.addEventListener("click", () => {
        photos[index].likes = (photos[index].likes || 0) + 1;
        saveData();
        renderPhotos();
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        if (confirm("Delete this photo?")) {
          photos.splice(index, 1);
          saveData();
          renderPhotos();
        }
      });

      card.append(image, caption, likeButton, deleteButton);
      gallery.appendChild(card);
    });
  }

  if (uploadButton && photoInput) {
    uploadButton.addEventListener("click", () => photoInput.click());
  }

  if (photoInput) {
    photoInput.addEventListener("change", event => {
      const files = Array.from(event.target.files || []);

      files.forEach(file => {
        if (!file.type.startsWith("image/")) return;

        if (file.size > 2 * 1024 * 1024) {
          alert(`${file.name} is larger than 2 MB. Please choose a smaller photo.`);
          return;
        }

        const reader = new FileReader();

        reader.onload = () => {
          photos.unshift({
            image: reader.result,
            caption: file.name,
            likes: 0
          });

          saveData();
          renderPhotos();
          celebrate();
        };

        reader.readAsDataURL(file);
      });

      photoInput.value = "";
    });
  }

  // STORIES AND COMMENTS
  function renderStories() {
    if (!storiesContainer) return;
    storiesContainer.innerHTML = "";

    stories.forEach(story => {
      const article = document.createElement("article");
      article.className = "story-card";

      const heading = document.createElement("h3");
      heading.textContent = story.name;

      const rating = document.createElement("p");
      rating.textContent = "⭐".repeat(story.rating);

      const content = document.createElement("p");
      content.textContent = story.text;

      article.append(heading, rating, content);
      storiesContainer.appendChild(article);
    });
  }

  if (storyForm) {
    storyForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = document.getElementById("storyName")?.value.trim();
      const text = document.getElementById("storyText")?.value.trim();
      const rating = Number(document.getElementById("storyRating")?.value || 5);

      if (!name || !text) {
        alert("Please enter your name and hiking story.");
        return;
      }

      stories.unshift({ name, text, rating });
      saveData();
      renderStories();
      storyForm.reset();
      celebrate();
      alert("Your hiking story has been saved!");
    });
  }

  // INBOX MESSAGES
  function renderMessages() {
    if (!messagesContainer) return;
    messagesContainer.innerHTML = "";

    messages.forEach(message => {
      const article = document.createElement("article");
      article.className = "message-card";

      const heading = document.createElement("h3");
      heading.textContent = `From: ${message.name}`;

      const content = document.createElement("p");
      content.textContent = message.text;

      article.append(heading, content);
      messagesContainer.appendChild(article);
    });
  }

  if (messageForm) {
    messageForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = document.getElementById("messageName")?.value.trim();
      const text = document.getElementById("messageText")?.value.trim();

      if (!name || !text) {
        alert("Please enter your name and message.");
        return;
      }

      messages.unshift({ name, text });
      saveData();
      renderMessages();
      messageForm.reset();
      alert("Your message has been saved in this browser!");
    });
  }

  // MOBILE NAVIGATION
  const menuButton = document.getElementById("menuButton");
  const navigation = document.getElementById("mainNavigation");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("show");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // FILTER GALLERY
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      document.querySelectorAll(".photo-card").forEach(card => {
        card.style.display =
          filter === "all" || card.dataset.category === filter
            ? ""
            : "none";
      });
    });
  });

  // MOUNTAIN MASCOT REACTION
  if (mascot) {
    mascot.addEventListener("click", () => {
      celebrate();
      alert("Welcome to Mount Makiling! 🌿 Protect nature and leave no trace.");
    });
  }

  // Initial display
  renderPhotos();
  renderStories();
  renderMessages();
});
